import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, rm } from "node:fs/promises";
import { build } from "esbuild";
import { writePages } from "./adapter-pages.mjs";

if (!process.argv.includes("--built"))
  execFileSync(process.execPath, ["scripts/check-adapter-types.mjs"], {
    stdio: "inherit",
  });

const directory = "examples/adapters/dist";
const sources = {
  vanilla: "examples/adapters/vanilla/main.mjs",
  react: "examples/adapters/react/main.tsx",
  vue: "examples/adapters/vue/main.ts",
  angular: "examples/adapters/angular/main.ts",
  reagent: "adapters/reagent/dist/reagent/main.js",
  reagent2: "adapters/reagent/dist/reagent2/main.js",
};
const fixtures = {
  react: "adapters/react/test/fixture.tsx",
  vue: "adapters/vue/test/fixture.ts",
  angular: "adapters/angular/test/fixture.ts",
  reagent: "adapters/reagent/dist/reagent/controls.js",
  reagent2: "adapters/reagent/dist/reagent2/controls.js",
};
const selected = (process.env.ADAPTER ?? Object.keys(sources).join(",")).split(
  ",",
);
assert.ok(
  selected.every((name) => Object.hasOwn(sources, name)),
  "unknown example",
);
if (selected.some((name) => name.startsWith("reagent")))
  execFileSync(process.execPath, ["scripts/build-reagent.mjs"], {
    stdio: "inherit",
  });
const entries = Object.fromEntries(
  selected.map((name) => [name, sources[name]]),
);
for (const name of selected.filter((name) => Object.hasOwn(fixtures, name)))
  entries[`${name}-conformance`] = fixtures[name];
await rm(directory, { recursive: true, force: true });
await mkdir(directory, { recursive: true });
const result = await build({
  entryPoints: entries,
  outdir: `${directory}/assets`,
  bundle: true,
  splitting: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  jsx: "automatic",
  minify: true,
  loader: { ".css": "empty" },
  entryNames: "[name]-[hash]",
  chunkNames: "chunks/[name]-[hash]",
  metafile: true,
});
await writePages(directory, entries, selected, result.metafile);
await import("./build-code-editor-fixture.mjs");
console.log(`Built ${selected.join(", ")} in ${directory}/`);
