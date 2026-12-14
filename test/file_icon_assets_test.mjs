import assert from "node:assert/strict";
import test from "node:test";
import { readFile, access } from "node:fs/promises";

test("every file-language mapping has a bundled Devicon asset", async () => {
  const source = await readFile("src/aoife/file_icon.gleam", "utf8");
  const names = new Set(
    [...source.matchAll(/Some\("([a-z0-9-]+)"\)/g)].map((match) => match[1]),
  );
  assert.ok(names.size >= 30);
  await Promise.all(
    [...names].map((name) => access(`priv/icon-packs/devicon/${name}.svg`)),
  );
});
