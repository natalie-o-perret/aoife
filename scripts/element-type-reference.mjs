import { dirname, relative } from "node:path";

export const identifier = (name) =>
  /^(?:default|class|function|new|delete|return|var|const|let|in|for|switch|case|throw|try|catch|finally|typeof|void|with|do|while|if|else|import|export|extends|super|this|yield|await|enum|package|private|public|protected|interface|implements|static|break|continue|instanceof)$/.test(
    name,
  )
    ? `${name}$`
    : name;

export function variables(type, found = new Set()) {
  if (type.kind === "variable") found.add(type.id);
  for (const child of type.kind === "tuple"
    ? type.elements
    : (type.parameters ?? []))
    variables(child.type ?? child, found);
  if (type.kind === "fn") variables(type.return, found);
  return found;
}

export const generics = (ids) =>
  ids.length ? `<${ids.map((id) => `T${id}`).join(", ")}>` : "";

export function reference(type, current) {
  if (type.kind === "variable") return `T${type.id}`;
  if (type.kind === "tuple")
    return `[${type.elements.map((item) => reference(item, current)).join(", ")}]`;
  if (type.kind === "fn")
    return `(${type.parameters.map((item, index) => `arg${index}: ${reference(item, current)}`).join(", ")}) => ${reference(type.return, current)}`;
  const parameters = type.parameters.map((item) => reference(item, current));
  const args = parameters.length ? `<${parameters.join(", ")}>` : "";
  if (type.module === "gleam") {
    const primitive = {
      String: "string",
      Int: "number",
      Float: "number",
      Bool: "boolean",
      Nil: "void",
    }[type.name];
    if (primitive) return primitive;
    if (type.name === "List") return `Data.List${args}`;
  }
  if (type.name === "Element" && type.package === "lustre")
    return `Data.Tree${args}`;
  if (type.name === "Attribute" && type.package === "lustre")
    return `Data.Attribute${args}`;
  if (type.module === "gleam/option") return `Data.Option${args}`;
  if (type.module === "gleam" && type.name === "Result")
    return `Data.Result${args}`;
  if (type.module === "gleam/dynamic") return "unknown";
  if (type.module.startsWith("meridian_ui/")) {
    if (type.module === current) return `${type.name}${args}`;
    const path = relative(dirname(current), type.module);
    return `import(${JSON.stringify(path.startsWith(".") ? `${path}.js` : `./${path}.js`)}).${type.name}${args}`;
  }
  return `Data.Opaque<${JSON.stringify(`${type.module}.${type.name}`)}, [${parameters.join(", ")}]>`;
}
