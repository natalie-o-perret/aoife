import ts from "typescript";

const factory = ts.factory;
const empty = (node) =>
  ts.isIdentifier(node) && node.text === "$List$Empty$const";

/** Gleam list literals, or undefined when the expression is not one. */
export function listItems(node) {
  if (empty(node)) return [];
  if (!ts.isCallExpression(node) || !ts.isIdentifier(node.expression))
    return undefined;
  if (
    node.expression.text === "toList" &&
    node.arguments.length === 1 &&
    ts.isArrayLiteralExpression(node.arguments[0])
  )
    return [...node.arguments[0].elements];
  if (node.expression.text !== "listPrepend") return undefined;
  const [head, tail] = node.arguments;
  const rest = listItems(tail);
  return rest ? [head, ...rest] : [head, factory.createSpreadElement(tail)];
}

/** The message from Gleam's compiled `let assert` failure. */
export const failure = (node) =>
  node.expression.arguments?.find(
    (argument, index) => index === 5 && ts.isStringLiteral(argument),
  )?.text ?? "Pattern match failed";

// Readable script: data.list(...) for Gleam lists, short module aliases and expression arrows.
const simplify = (listName) => (context) => {
  const visit = (node) => {
    const items = listItems(node);
    if (items)
      return factory.createCallExpression(
        factory.createIdentifier(listName),
        undefined,
        [
          factory.createArrayLiteralExpression(
            items.map((item) => ts.visitNode(item, visit)),
          ),
        ],
      );
    if (ts.isThrowStatement(node))
      return factory.createThrowStatement(
        factory.createNewExpression(
          factory.createIdentifier("Error"),
          undefined,
          [factory.createStringLiteral(failure(node))],
        ),
      );
    if (ts.isIdentifier(node) && /^\$[a-z]/.test(node.text))
      return factory.createIdentifier(node.text.slice(1));
    if (
      ts.isArrowFunction(node) &&
      ts.isBlock(node.body) &&
      node.body.statements.length === 1 &&
      ts.isReturnStatement(node.body.statements[0])
    )
      return factory.updateArrowFunction(
        node,
        node.modifiers,
        node.typeParameters,
        ts.visitNodes(node.parameters, visit),
        node.type,
        node.equalsGreaterThanToken,
        ts.visitNode(node.body.statements[0].expression, visit),
      );
    return ts.visitEachChild(node, visit, context);
  };
  return (node) => ts.visitNode(node, visit);
};

/** The compiled example function, rewritten for JavaScript and TypeScript readers. */
export function scriptSource(fn, listName = "list") {
  const [result] = ts.transform(fn, [simplify(listName)]).transformed;
  return ts
    .createPrinter({ removeComments: true })
    .printNode(ts.EmitHint.Unspecified, result, fn.getSourceFile());
}
