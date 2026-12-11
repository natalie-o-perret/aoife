import { execFileSync } from "node:child_process";
import { cp } from "node:fs/promises";
import { build } from "esbuild";
import "./build-core.mjs";

for (const name of ["react", "vue", "angular"]) {
  const angular = name === "angular";
  execFileSync(
    process.execPath,
    [
      angular
        ? "node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js"
        : "node_modules/typescript/bin/tsc",
      "-p",
      `adapters/${name}/tsconfig.json`,
      ...(angular ? [] : ["--emitDeclarationOnly"]),
    ],
    { stdio: "inherit" },
  );
  await build({
    entryPoints: [
      angular
        ? `adapters/${name}/dist/index.js`
        : `adapters/${name}/src/index.ts`,
    ],
    outfile: `adapters/${name}/dist/index.js`,
    bundle: true,
    packages: "external",
    format: "esm",
    platform: "neutral",
    target: "es2022",
    jsx: "automatic",
    allowOverwrite: angular,
  });
  await cp("LICENSE", `adapters/${name}/dist/LICENSE`);
}
