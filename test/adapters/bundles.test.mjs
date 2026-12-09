import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

test("the core entry stays small and independent of the legacy enhancer", async () => {
  const source = await readFile("packages/core/dist/index.js", "utf8");
  assert.doesNotMatch(
    source,
    /from["']\.\//,
    "do not share an eager chunk with the legacy runtime",
  );
  assert.doesNotMatch(
    source,
    /meridian-autocomplete|meridian-code-source|echarts|prosemirror/,
  );
  assert.ok(gzipSync(source).length < 4000, "core exceeds its 4kB gzip budget");
});

test("npm adapters import their framework and shared core instead of bundling copies", async () => {
  for (const [name, framework] of [
    ["react", "react"],
    ["vue", "vue"],
    ["angular", "@angular/core"],
  ]) {
    const source = await readFile(`adapters/${name}/dist/index.js`, "utf8");
    assert.ok(
      source.includes(`"${framework}"`),
      `${name} framework remains external`,
    );
    assert.ok(
      source.includes('"@meridian-ui/core"'),
      `${name} shares the core`,
    );
    assert.ok(
      gzipSync(source).length < 9000,
      `${name} exceeds its 9kB gzip budget`,
    );
  }
});
