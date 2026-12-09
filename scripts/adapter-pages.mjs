import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";

export async function writePages(directory, entries, selected, metafile) {
  for (const name of ["meridian-ui.css", "fonts"])
    await cp(`packages/core/dist/${name}`, `${directory}/${name}`, {
      recursive: true,
    });
  await cp("examples/adapters/style.css", `${directory}/examples.css`);
  const styles = await Promise.all(
    ["meridian-ui.css", "examples.css"].map(async (name) => {
      const hash = createHash("sha256")
        .update(await readFile(`${directory}/${name}`))
        .digest("hex")
        .slice(0, 12);
      return `<link rel="stylesheet" href="../${name}?v=${hash}">`;
    }),
  );
  for (const [name, source] of Object.entries(entries)) {
    const script = Object.entries(metafile.outputs).find(
      ([, output]) => output.entryPoint === source,
    )?.[0];
    assert.ok(script, `missing ${name} entry`);
    const host =
      { angular: "meridian-example", "angular-conformance": "angular-test" }[
        name
      ] ?? "div";
    await mkdir(`${directory}/${name}`, { recursive: true });
    await writeFile(
      `${directory}/${name}/index.html`,
      `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Meridian ${name}</title>${styles.join("")}</head><body><${host} id="app"></${host}>
<script type="module" src="../${script.slice(directory.length + 1)}"></script></body></html>\n`,
    );
  }
  await writeFile(
    `${directory}/index.html`,
    `<!doctype html><html lang="en"><meta charset="utf-8"><title>Meridian frameworks</title><h1>Meridian frameworks</h1><ul>${selected.map((name) => `<li><a href="${name}/">${name}</a></li>`).join("")}</ul></html>\n`,
  );
}
