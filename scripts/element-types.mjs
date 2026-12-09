import assert from "node:assert/strict";
import { argumentNames } from "./catalogue-api.mjs";
import { declarations } from "./element-type-declarations.mjs";
import {
  generics,
  identifier,
  reference,
  variables,
} from "./element-type-reference.mjs";

export function elementTypes(source, module, current) {
  assert.equal(
    Object.keys(module["type-aliases"]).length,
    0,
    "Handle new public aliases explicitly",
  );
  const output = [
    'import type * as Data from "@meridian-ui/core/data";',
    "declare const variant: unique symbol;",
    ...declarations(module, current),
  ];
  for (const [name, fn] of Object.entries(module.functions)) {
    const names = argumentNames(source, name);
    const ids = new Set();
    for (const parameter of fn.parameters) variables(parameter.type, ids);
    variables(fn.return, ids);
    const parameters = fn.parameters.map(
      (parameter, index) =>
        `${identifier(names[index])}: ${reference(parameter.type, current)}`,
    );
    output.push(
      `export function ${identifier(name)}${generics([...ids].sort((a, b) => a - b))}(${parameters.join(", ")}): ${reference(fn.return, current)};`,
    );
  }
  return `${output.join("\n")}\n`;
}
