import { build } from "esbuild";
import { cp, mkdir, rm } from "node:fs/promises";
import { buildElements } from "./build-elements.mjs";

const outdir = "packages/core/dist";
await rm(outdir, { recursive: true, force: true });
await mkdir(outdir, { recursive: true });
await build({
  entryPoints: {
    index: "packages/core/src/index.mjs",
    legacy: "packages/core/src/legacy.mjs",
    select: "packages/core/src/select.mjs",
  },
  outdir,
  bundle: true,
  format: "esm",
  platform: "neutral",
  target: "es2022",
  minify: true,
  legalComments: "external",
});
for (const name of ["index", "legacy", "select"])
  await cp(`packages/core/src/${name}.d.ts`, `${outdir}/${name}.d.ts`);
await cp("priv/aoife.css", `${outdir}/aoife.css`);
await cp("priv/ICON-NOTICES.md", `${outdir}/ICON-NOTICES.md`);
await cp("LICENSE", `${outdir}/LICENSE`);
await cp("priv/fonts", `${outdir}/fonts`, { recursive: true });
await cp("priv/icon-packs", `${outdir}/icon-packs`, { recursive: true });
await buildElements(outdir);
