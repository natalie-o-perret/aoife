import { build } from "esbuild";
import { cp, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const directory = fileURLToPath(new URL("./", import.meta.url));
const outdir = `${directory}dist`;
await mkdir(outdir, { recursive: true });
await build({
  entryPoints: [`${directory}main.ts`],
  outfile: `${outdir}/main.js`,
  tsconfig: `${directory}tsconfig.json`,
  bundle: true,
  format: "esm",
  target: "es2022",
  sourcemap: true,
});
await cp(`${directory}index.html`, `${outdir}/index.html`);
const styles = import.meta.resolve("@meridian-ui/core/styles.css");
await cp(new URL(styles), `${outdir}/styles.css`);
await cp(new URL("./fonts", styles), `${outdir}/fonts`, {
  recursive: true,
});
