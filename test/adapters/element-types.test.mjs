import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import test from "node:test";
import { list, Some, Ok, properties } from "@meridian-ui/core/data";
import { elementTypes } from "../../scripts/element-types.mjs";
import { reference } from "../../scripts/element-type-reference.mjs";

test("data helpers use the compiled runtime's lists, options and results", () => {
  assert.deepEqual([...list(new Set([1, 2]))], [1, 2]);
  assert.equal(new Some("value")[0], "value");
  assert.equal(new Ok(3).isOk(), true);
  const attrs = [
    ...properties({ "aria-disabled": false, "data-open": false, title: null }),
  ];
  assert.deepEqual(
    attrs.map(({ name, value }) => [name, value]),
    [
      ["aria-disabled", "false"],
      ["data-open", "false"],
    ],
  );
});

test("compiler-derived component declarations all typecheck, including Select.Option", () => {
  const directory = "packages/core/dist/types";
  const files = readdirSync(directory).filter((file) => file.endsWith(".d.ts"));
  assert.ok(files.length > 90);
  execFileSync(
    process.execPath,
    [
      "node_modules/typescript/bin/tsc",
      "--noEmit",
      "--strict",
      "--module",
      "nodenext",
      "--moduleResolution",
      "nodenext",
      "--target",
      "ES2022",
      ...files.map((file) => `${directory}/${file}`),
    ],
    { stdio: "pipe" },
  );
});

test("declarations keep cross-module paths and reject unsupported public aliases", () => {
  assert.equal(
    reference(
      {
        kind: "named",
        module: "meridian_ui/table",
        name: "Model",
        parameters: [],
      },
      "meridian_ui/tree_table",
    ),
    'import("./table.js").Model',
  );
  assert.throws(
    () => elementTypes("", { "type-aliases": { New: {} } }, "test"),
    /aliases/,
  );
});
