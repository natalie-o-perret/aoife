import assert from "node:assert/strict";
import test from "node:test";
import { access, readFile, readdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";

test("public documentation links resolve after the guide split", async () => {
  const guides = (await readdir("docs", { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => `docs/${entry.name}`);
  for (const file of [
    "README.md",
    "packages/core/README.md",
    ...guides,
    ...["react", "vue", "angular", "reagent"].map(
      (name) => `adapters/${name}/README.md`,
    ),
  ]) {
    const source = await readFile(file, "utf8");
    assert.ok(
      file === "docs/migration.md" || !/meridian/i.test(source),
      `${file}: old repository URL`,
    );
    for (const [command] of source.matchAll(
      /^(?:npm install|yarn add|pnpm add|bun add) .+$/gm,
    ))
      if (/@aoife\/(?:react|vue|angular)\b/.test(command))
        assert.ok(
          command.includes("@aoife/core"),
          `${file}: importable stylesheet dependency`,
        );
    for (const [, href] of source.matchAll(/\[[^\]\n]*\]\(([^\s)]+)\)/g)) {
      if (/^(?:https?:|mailto:|#)/.test(href)) continue;
      const target = decodeURIComponent(href.split("#")[0]);
      if (!target) continue;
      await assert.doesNotReject(
        access(resolve(dirname(file), target)),
        `${file}: missing documentation target ${href}`,
      );
    }
  }
});

test("catalogue help links follow the split guides instead of removed README anchors", async () => {
  const source = await readFile("site/catalogue.mjs", "utf8");
  assert.ok(source.includes("${repository}/blob/main/docs/layout.md"));
  assert.ok(source.includes("${repository}/blob/main/docs/lustre.md"));
  assert.ok(!source.includes("${repository}#"));
});
