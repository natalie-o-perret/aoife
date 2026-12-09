import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import { build } from "esbuild";
import { chromium, firefox, webkit } from "playwright";

const entries = JSON.parse(await readFile("dist/catalogue.json", "utf8"));
const runtime = resolve("examples/catalogue/build/dev/javascript");
const families = [...new Set(entries.map((entry) => entry.family))];
const imports = families.map(
  (family) =>
    `import * as ${family} from ${JSON.stringify(`${runtime}/meridian_catalogue/catalogue/${family}.mjs`)};`,
);
const bundle = await build({
  stdin: {
    contents: [
      'import { mountView } from "@meridian-ui/core/view";',
      ...imports,
      `window.catalogueViews = { mountView, families: { ${families.join(", ")} } };`,
    ].join("\n"),
    resolveDir: process.cwd(),
  },
  alias: { "@meridian-ui/core/runtime": runtime },
  bundle: true,
  write: false,
  format: "iife",
});

const engines = { chromium, firefox, webkit };
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  const engine = engines[name];
  assert.ok(engine, `Unknown browser: ${name}`);
  test(`${name}: all ${entries.length} shared example definitions render and accept properties`, async () => {
    const browser = await engine.launch({ headless: true });
    try {
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.stack));
      await page.setContent('<main id="host"></main>');
      await page.addStyleTag({ path: "priv/meridian-ui.css" });
      await page.addScriptTag({ content: bundle.outputFiles[0].text });
      for (const width of [1440, 320]) {
        await page.setViewportSize({ width, height: 900 });
        for (const entry of entries) {
          const result = await page.evaluate(({ family, id, properties }) => {
            const { mountView, families } = catalogueViews;
            const example = families[family].example(id);
            let model = example.initial;
            let configuring = false;
            let configured = false;
            const host = document.getElementById("host");
            const view = mountView(host, example.view(model), (message) => {
              [model] = example.update(model, message);
              if (configuring) configured = true;
              view.update(example.view(model));
            });
            const root = document.getElementById("demo-root");
            const rendered = Boolean(root?.children.length);
            configuring = true;
            root.dispatchEvent(
              new CustomEvent("meridian-properties", {
                detail: Object.fromEntries(
                  properties.map((property) => [
                    property.name,
                    String(property.value),
                  ]),
                ),
              }),
            );
            view.dispose();
            configuring = false;
            return {
              rendered,
              configured,
              empty: host.childNodes.length === 0,
            };
          }, entry);
          assert.deepEqual(
            result,
            { rendered: true, configured: true, empty: true },
            `${entry.id} at ${width}px`,
          );
          assert.deepEqual(errors, [], `${entry.id} at ${width}px`);
        }
      }
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
}
