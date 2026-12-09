import { build } from "esbuild";
import { mkdir, writeFile } from "node:fs/promises";

const directory = "test-results/code-editor-browser";
await mkdir(directory, { recursive: true });
await build({
  entryPoints: { fixture: "test/adapters/code-editor-fixture.mjs" },
  outdir: directory,
  bundle: true,
  format: "esm",
  splitting: true,
  define: { "process.env.NODE_ENV": '"development"' },
});
await writeFile(
  `${directory}/index.html`,
  '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width, initial-scale=1"><title>CodeEditor test</title><link rel="stylesheet" href="/priv/meridian-ui.css"><body class="meridian-ui" style="margin:0;padding:16px;background:var(--bg)"><h1>Code editor</h1><main id="host"></main><button>After editor</button><script type="module" src="./fixture.js"></script></body></html>',
);
