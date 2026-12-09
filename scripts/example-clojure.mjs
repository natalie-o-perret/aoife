import ts from "typescript";
import { failure, listItems } from "./example-script.mjs";
import { jsArray, jsObject, list, vector } from "./clojure-print.mjs";

const kebab = (name) => name.replaceAll("_", "-");
// Gleam temporaries: `$` is a case subject and `_block` a case result.
const local = (name) =>
  /^\$\d*$/.test(name)
    ? `subject${name.slice(1) && `-${name.slice(1)}`}`
    : kebab(name.replace(/^_+/, "")) || "value";
const operators = {
  [ts.SyntaxKind.EqualsEqualsEqualsToken]: "=",
  [ts.SyntaxKind.ExclamationEqualsEqualsToken]: "not=",
  [ts.SyntaxKind.LessThanToken]: "<",
  [ts.SyntaxKind.LessThanEqualsToken]: "<=",
  [ts.SyntaxKind.GreaterThanToken]: ">",
  [ts.SyntaxKind.GreaterThanEqualsToken]: ">=",
  [ts.SyntaxKind.MinusToken]: "-",
  [ts.SyntaxKind.AsteriskToken]: "*",
  [ts.SyntaxKind.SlashToken]: "/",
  [ts.SyntaxKind.PercentToken]: "rem",
  [ts.SyntaxKind.BarBarToken]: "or",
  [ts.SyntaxKind.AmpersandAmpersandToken]: "and",
};
const text = (node) =>
  ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);

/** Translates one compiled example expression. Unknown syntax fails the build. */
export function expression(node, names) {
  const items = listItems(node);
  if (items) {
    const spread = items.at(-1) && ts.isSpreadElement(items.at(-1));
    const values = jsArray(
      ...items
        .slice(0, spread ? -1 : undefined)
        .map((item) => expression(item, names)),
    );
    return spread
      ? list(
          "data/list",
          list(
            ".concat",
            values,
            list("js/Array.from", expression(items.at(-1).expression, names)),
          ),
        )
      : list("data/list", values);
  }
  if (ts.isParenthesizedExpression(node))
    return expression(node.expression, names);
  if (ts.isIdentifier(node))
    return names.has(node.text) ? node.text : local(node.text);
  if (text(node)) return JSON.stringify(node.text);
  if (ts.isNumericLiteral(node)) return node.text;
  if (node.kind === ts.SyntaxKind.TrueKeyword) return "true";
  if (node.kind === ts.SyntaxKind.FalseKeyword) return "false";
  if (ts.isPropertyAccessExpression(node)) {
    const module = alias(node.expression);
    return module
      ? `${module}/${node.name.text}`
      : list(`.-${node.name.text}`, expression(node.expression, names));
  }
  if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
    const args = (node.arguments ?? []).map((item) => expression(item, names));
    const callee = node.expression;
    const inline = ts.isParenthesizedExpression(callee) && callee.expression;
    // Gleam compiles a case in argument position to an immediately called arrow.
    if (
      inline &&
      ts.isArrowFunction(inline) &&
      !args.length &&
      !inline.parameters.length
    )
      return expression(inline, names).items[2];
    if (ts.isNewExpression(node))
      return ts.isIdentifier(callee)
        ? list(`${callee.text}.`, ...args)
        : list("new", expression(callee, names), ...args);
    if (ts.isPropertyAccessExpression(callee) && !alias(callee.expression))
      return list(
        `.${callee.name.text}`,
        expression(callee.expression, names),
        ...args,
      );
    return list(expression(callee, names), ...args);
  }
  if (ts.isArrowFunction(node))
    return list(
      "fn",
      vector(...node.parameters.map((parameter) => local(parameter.name.text))),
      ts.isBlock(node.body)
        ? block(node.body.statements, names)
        : expression(node.body, names),
    );
  if (ts.isBinaryExpression(node)) {
    const [left, right] = [
      expression(node.left, names),
      expression(node.right, names),
    ];
    const kind = node.operatorToken.kind;
    if (kind === ts.SyntaxKind.InstanceOfKeyword)
      return list("instance?", right, left);
    if (kind === ts.SyntaxKind.PlusToken)
      return list(
        text(node.left) || text(node.right) ? "str" : "+",
        left,
        right,
      );
    if (operators[kind]) return list(operators[kind], left, right);
  }
  if (ts.isPrefixUnaryExpression(node))
    return list(
      node.operator === ts.SyntaxKind.ExclamationToken ? "not" : "-",
      expression(node.operand, names),
    );
  if (ts.isElementAccessExpression(node))
    return list(
      "aget",
      expression(node.expression, names),
      expression(node.argumentExpression, names),
    );
  if (ts.isConditionalExpression(node))
    return list(
      "if",
      ...[node.condition, node.whenTrue, node.whenFalse].map((item) =>
        expression(item, names),
      ),
    );
  if (ts.isArrayLiteralExpression(node))
    return jsArray(...node.elements.map((item) => expression(item, names)));
  if (ts.isObjectLiteralExpression(node))
    return jsObject(
      ...node.properties.flatMap((item) => [
        `:${item.name.text}`,
        expression(item.initializer, names),
      ]),
    );
  throw new Error(
    `Unsupported compiled syntax: ${ts.SyntaxKind[node.kind]} ${node.getText()}`,
  );
}

const alias = (node) =>
  ts.isIdentifier(node) && /^\$[a-z]/.test(node.text)
    ? kebab(node.text.slice(1))
    : undefined;

const assigns = (statement, name) =>
  (ts.isExpressionStatement(statement) &&
    ts.isBinaryExpression(statement.expression) &&
    statement.expression.left.text === name) ||
  (ts.isIfStatement(statement) && statement.getText().includes(`${name} =`));

/** Turns compiled statements into one `let` expression. */
export function block(statements, names, target) {
  const bindings = [];
  for (let index = 0; index < statements.length; index++) {
    const statement = statements[index];
    const last = index === statements.length - 1;
    if (ts.isReturnStatement(statement))
      return finish(bindings, expression(statement.expression, names));
    if (ts.isThrowStatement(statement))
      return finish(
        bindings,
        list("throw", list("js/Error.", JSON.stringify(failure(statement)))),
      );
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        const name = declaration.name.text;
        if (declaration.initializer) {
          bindings.push(
            local(name),
            expression(declaration.initializer, names),
          );
          continue;
        }
        // `let x;` starts a Gleam block or case that ends by assigning x.
        let end = index + 1;
        while (end < statements.length && !assigns(statements[end], name))
          end++;
        if (end === statements.length) throw new Error(`Unassigned ${name}`);
        bindings.push(
          local(name),
          block(statements.slice(index + 1, end + 1), names, name),
        );
        index = end;
      }
    } else if (
      target &&
      assigns(statement, target) &&
      ts.isExpressionStatement(statement)
    )
      return finish(bindings, expression(statement.expression.right, names));
    else if (ts.isIfStatement(statement) && last)
      return finish(bindings, branch(statement, names, target));
    else if (ts.isIfStatement(statement))
      bindings.push("_", branch(statement, names));
    else
      throw new Error(`Unsupported compiled statement: ${statement.getText()}`);
  }
  throw new Error("Compiled block has no result");
}

const finish = (bindings, result) =>
  bindings.length ? list("let", vector(...bindings), result) : result;
const body = (node, names, target) =>
  block(ts.isBlock(node) ? node.statements : [node], names, target);

// Gleam case chains read as `cond`. A lone guard becomes `when`.
function branch(node, names, target) {
  if (!node.elseStatement)
    return list(
      "when",
      expression(node.expression, names),
      body(node.thenStatement, names, target),
    );
  const clauses = [];
  let current = node;
  while (ts.isIfStatement(current)) {
    clauses.push(
      expression(current.expression, names),
      body(current.thenStatement, names, target),
    );
    current = current.elseStatement;
  }
  const otherwise = body(current, names, target);
  return clauses.length === 2
    ? list("if", ...clauses, otherwise)
    : list("cond", ...clauses, ":else", otherwise);
}
