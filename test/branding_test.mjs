import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("the public package, module and catalogue names are Aoife", async () => {
  assert.match(await readFile("gleam.toml", "utf8"), /^name = "aoife"$/m);
  await access("src/aoife.gleam");
  await access("src/aoife/button.gleam");
  await access("priv/aoife.css");
  for (const [directory, name] of [
    ["packages/core", "core"],
    ["adapters/react", "react"],
    ["adapters/vue", "vue"],
    ["adapters/angular", "angular"],
  ]) {
    const pkg = JSON.parse(await readFile(`${directory}/package.json`, "utf8"));
    assert.equal(pkg.name, `@aoife/${name}`);
    assert.equal(
      pkg.repository.url,
      "git+https://github.com/natalie-o-perret/aoife.git",
    );
  }
  assert.match(
    await readFile("adapters/reagent/src/aoife/reagent.cljs", "utf8"),
    /^\(ns aoife\.reagent/,
  );
  const page = await readFile("site/index.html", "utf8");
  assert.ok(page.includes("<span>Aoife</span>"));
  assert.ok(!page.includes(">UI</span>"));
});
