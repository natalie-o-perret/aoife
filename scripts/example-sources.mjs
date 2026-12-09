import { posix } from "node:path";
import ts from "typescript";
import { format } from "prettier";
import { block, expression } from "./example-clojure.mjs";
import { list, print, vector } from "./clojure-print.mjs";
import { scriptSource } from "./example-script.mjs";

// Public @meridian-ui/core entry points for the compiled Lustre modules.
const lustre = {
  "lustre/lustre/attribute.mjs": "attribute",
  "lustre/lustre/effect.mjs": "effect",
  "lustre/lustre/element.mjs": "element",
  "lustre/lustre/element/html.mjs": "html",
  "lustre/lustre/element/keyed.mjs": "keyed",
  "lustre/lustre/element/svg.mjs": "svg",
  "lustre/lustre/event.mjs": "event",
};

// Compiled Gleam imports, mapped to what an application imports.
function packagePath(specifier) {
  const path = posix.join("meridian_catalogue/catalogue", specifier);
  if (["gleam.mjs", "meridian_catalogue/gleam.mjs"].includes(path))
    return "@meridian-ui/core/gleam/prelude";
  const component = /^meridian_ui\/meridian_ui\/(\w+)\.mjs$/.exec(path);
  if (component) return `@meridian-ui/core/components/${component[1]}`;
  if (lustre[path]) return `@meridian-ui/core/${lustre[path]}`;
  const stdlib = /^gleam_stdlib\/gleam\/(.+)\.mjs$/.exec(path);
  if (stdlib) return `@meridian-ui/core/gleam/${stdlib[1]}`;
  // Catalogue helpers are example code that lives beside the example.
  const local = /^meridian_catalogue\/(.+)\.mjs$/.exec(path);
  if (local) return `./${local[1]}`;
  return `@meridian-ui/core/runtime/${path}`;
}

// Free identifiers only: member names like `badge.view` are not bindings.
function used(node, found = new Set()) {
  if (ts.isIdentifier(node)) found.add(node.text);
  else if (ts.isPropertyAccessExpression(node)) used(node.expression, found);
  else
    ts.forEachChild(node, (child) => {
      used(child, found);
    });
  return found;
}

const exported = (item) =>
  item.modifiers?.some(
    (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
  );
const declared = (item) =>
  ts.isVariableStatement(item)
    ? item.declarationList.declarations.map(
        (declaration) => declaration.name.text,
      )
    : [item.name?.text];
const skipped = new Set([
  "toList",
  "listPrepend",
  "makeError",
  "$List$Empty$const",
]);

/** JavaScript/TypeScript and ClojureScript versions of one compiled example view. */
export async function exampleSources(compiled, family, name) {
  const file = ts.createSourceFile(
    `${family}.mjs`,
    compiled,
    ts.ScriptTarget.ES2022,
    true,
  );
  const top = new Map();
  for (const item of file.statements)
    if (
      ts.isFunctionDeclaration(item) ||
      ts.isClassDeclaration(item) ||
      ts.isVariableStatement(item)
    )
      for (const declaration of declared(item)) top.set(declaration, item);
  const fn = top.get(name);
  if (!fn || !ts.isFunctionDeclaration(fn))
    throw new Error(`Missing compiled example: ${family}.${name}`);
  // Private helpers come along, dependencies first, so the snippet stands alone.
  const helpers = [];
  const names = new Set();
  const visit = (item) => {
    for (const found of used(
      ts.isFunctionDeclaration(item) ? item.body : item,
    )) {
      names.add(found);
      const helper = top.get(found);
      if (
        !helper ||
        helper === fn ||
        exported(helper) ||
        skipped.has(found) ||
        helpers.includes(helper)
      )
        continue;
      if (ts.isClassDeclaration(helper))
        throw new Error(`${family}.${name} uses private type ${found}`);
      helpers.push(helper);
      visit(helper);
      helpers.push(helpers.splice(helpers.indexOf(helper), 1)[0]);
    }
  };
  visit(fn);
  const modules = [];
  const named = new Map();
  for (const item of file.statements) {
    if (!ts.isImportDeclaration(item)) continue;
    const path = packagePath(item.moduleSpecifier.text);
    const bindings = item.importClause.namedBindings;
    if (ts.isNamespaceImport(bindings)) {
      if (names.has(bindings.name.text))
        modules.push([bindings.name.text.slice(1), path]);
    } else
      for (const element of bindings.elements)
        if (names.has(element.name.text) && !skipped.has(element.name.text))
          named.set(element.name.text, path);
  }
  const own = `./catalogue/${family}`;
  for (const [found, item] of top)
    if (item !== fn && exported(item) && names.has(found))
      named.set(found, own);
  const parts = [...helpers, fn];
  const lists = parts.some((item) =>
    /\b(?:toList|listPrepend)\(|\$List\$Empty\$const/.test(item.getText()),
  );
  const byPath = Map.groupBy(named, ([, path]) => path);
  const script = [
    // Gleam's own list module may already be called `list`.
    ...(lists
      ? [
          names.has("$list")
            ? 'import { list as listOf } from "@meridian-ui/core/data";'
            : 'import { list } from "@meridian-ui/core/data";',
        ]
      : []),
    ...modules.map(([alias, path]) => `import * as ${alias} from "${path}";`),
    ...[...byPath].map(
      ([path, items]) =>
        `import { ${items.map(([item]) => item).join(", ")} } from "${path}";`,
    ),
    ...parts.map(
      (item) =>
        `\n${scriptSource(item, names.has("$list") ? "listOf" : "list")}`,
    ),
  ].join("\n");
  const kebab = (value) => value.replaceAll("_", "-");
  const requires = [
    ...(lists ? [vector('"@meridian-ui/core/data"', ":as", "data")] : []),
    ...modules.map(([alias, path]) =>
      vector(JSON.stringify(path), ":as", kebab(alias)),
    ),
    ...[...byPath].map(([path, items]) =>
      vector(
        JSON.stringify(path),
        ":refer",
        vector(...items.map(([item]) => item)),
      ),
    ),
  ];
  const keep = new Set(named.keys());
  const definition = (item) =>
    ts.isFunctionDeclaration(item)
      ? list(
          item === fn ? "defn" : "defn-",
          kebab(item.name.text),
          vector(
            ...item.parameters.map((parameter) => kebab(parameter.name.text)),
          ),
          block(item.body.statements, keep),
        )
      : list(
          "def",
          "^:private",
          kebab(declared(item)[0]),
          expression(item.declarationList.declarations[0].initializer, keep),
        );
  const clojure = [
    print(list("ns", `app.${kebab(family)}`, list(":require", ...requires))),
    ...parts.map((item) => `\n${print(definition(item))}`),
  ].join("\n");
  return {
    script: await format(script, { parser: "babel" }),
    clojure: `${clojure}\n`,
  };
}
