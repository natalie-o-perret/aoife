import { build } from "esbuild";
import { cp, mkdir } from "node:fs/promises";

const outdir = "packages/core/dist";
await mkdir(outdir, { recursive: true });
await build({
  entryPoints: {
    index: "packages/core/src/index.mjs",
    legacy: "packages/core/src/legacy.mjs",
  },
  outdir,
  bundle: true,
  splitting: true,
  format: "esm",
  platform: "neutral",
  target: "es2022",
  chunkNames: "chunks/[name]-[hash]",
  minify: true,
  legalComments: "external",
});
for (const name of ["index", "legacy"])
  await cp(`packages/core/src/${name}.d.ts`, `${outdir}/${name}.d.ts`);
await cp("priv/meridian-ui.css", `${outdir}/meridian-ui.css`);
await cp("priv/fonts", `${outdir}/fonts`, { recursive: true });
