import { build } from "esbuild";
import { copyFile } from "node:fs/promises";

await build({
  entryPoints: ["adapters/vue/src/index.ts"],
  outfile: "adapters/vue/dist/index.js",
  bundle: true,
  format: "esm",
  platform: "neutral",
  external: ["vue", "@meridian-ui/core"],
});
await build({
  entryPoints: ["examples/adapters/vue/main.ts"],
  outfile: "examples/adapters/vue/dist/app.js",
  bundle: true,
  format: "esm",
  loader: { ".woff2": "file" },
  define: { "process.env.NODE_ENV": '"production"' },
});
await copyFile(
  "examples/adapters/vue/index.html",
  "examples/adapters/vue/dist/index.html",
);
await build({
  entryPoints: ["adapters/vue/test/fixture.ts"],
  outfile: "examples/adapters/vue/dist/fixture.js",
  bundle: true,
  format: "esm",
  define: { "process.env.NODE_ENV": '"production"' },
});
