import { execFileSync } from "node:child_process";
import {
  cp,
  mkdir,
  readFile,
  readdir,
  stat,
  writeFile,
} from "node:fs/promises";
import { relative } from "node:path";
import { elementTypes } from "./element-types.mjs";

export async function buildElements(outdir) {
  execFileSync("gleam", ["build"], { encoding: "utf8" });
  const api = JSON.parse(
    execFileSync("gleam", ["export", "package-interface"], {
      encoding: "utf8",
    }),
  );
  const compiled = "build/dev/javascript";
  await mkdir(`${outdir}/runtime`, { recursive: true });
  for (const entry of await readdir(compiled, { withFileTypes: true })) {
    if (entry.name === "prelude.mjs") {
      await cp(`${compiled}/${entry.name}`, `${outdir}/runtime/${entry.name}`);
    } else if (entry.isDirectory() && entry.name !== "gleeunit") {
      const directory = `${compiled}/${entry.name}`;
      await cp(directory, `${outdir}/runtime/${entry.name}`, {
        recursive: true,
        filter: async (path) => {
          if (!(await stat(path)).isDirectory() && !path.endsWith(".mjs"))
            return false;
          const local = relative(directory, path);
          return (
            entry.name !== "aoife" ||
            !local ||
            local === "gleam.mjs" ||
            local === "aoife.mjs" ||
            local === "aoife" ||
            local.startsWith("aoife/")
          );
        },
      });
    }
  }
  for (const [name, module] of Object.entries(api.modules)) {
    if (!name.startsWith("aoife/")) continue;
    const file = `${outdir}/types/${name.slice("aoife/".length)}.d.ts`;
    await mkdir(file.slice(0, file.lastIndexOf("/")), { recursive: true });
    const source = await readFile(`src/${name}.gleam`, "utf8");
    await writeFile(file, elementTypes(source, module, name));
  }
  for (const file of [
    "data.mjs",
    "data.d.ts",
    "view.mjs",
    "view.d.ts",
    "view-lifecycle.mjs",
    "scrollbars.mjs",
    "scrollbars.d.ts",
    "code-editor.mjs",
    "code-editor.d.ts",
  ])
    await cp(`packages/core/src/${file}`, `${outdir}/${file}`);
  await cp(
    "src/aoife/internal/vendor/LICENCES.md",
    `${outdir}/ENGINE-NOTICES.md`,
  );
  let notices = "# Compiled runtime dependencies\n";
  for (const entry of await readdir("build/packages", {
    withFileTypes: true,
  })) {
    if (!entry.isDirectory() || entry.name === "gleeunit") continue;
    const directory = `build/packages/${entry.name}`;
    for (const file of await readdir(directory)) {
      if (/^licen[cs]e(?:\.|$)/i.test(file))
        notices += `\n# ${entry.name}\n\n${await readFile(`${directory}/${file}`, "utf8")}`;
    }
  }
  await writeFile(`${outdir}/RUNTIME-NOTICES.md`, notices);
}
