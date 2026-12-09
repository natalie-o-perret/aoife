import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";
import { chromium, firefox, webkit } from "playwright";

const bundle = await build({
  entryPoints: ["test/adapters/framework-view-fixture.mjs"],
  bundle: true,
  write: false,
  format: "iife",
  define: { "process.env.NODE_ENV": '"development"' },
});

const engines = { chromium, firefox, webkit };
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  const engine = engines[name];
  assert.ok(engine, `Unknown browser: ${name}`);
  test(`${name}: framework-owned state updates renderer-owned views`, async () => {
    const browser = await engine.launch({ headless: true });
    try {
      for (const framework of ["react", "vue", "angular"]) {
        const page = await browser.newPage();
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await page.setContent(
          '<p id="outside">Caller content</p><main id="host"></main>',
        );
        await page.addScriptTag({ content: bundle.outputFiles[0].text });
        await page.evaluate(async (framework) => {
          window.stopFramework = await startFramework(framework);
        }, framework);
        await page.getByRole("button", { name: "Count 0" }).click();
        await page.getByRole("button", { name: "Count 1" }).waitFor();
        assert.equal(
          await page.getByLabel("Framework count").textContent(),
          "1",
          framework,
        );
        await page.getByRole("textbox").fill("keep this");
        await page.getByRole("button", { name: "Count 1" }).click();
        await page.getByRole("button", { name: "Count 2" }).waitFor();
        assert.equal(
          await page.getByRole("textbox").inputValue(),
          "keep this",
          framework,
        );
        await page.evaluate(() => stopFramework());
        assert.equal(await page.locator("#host").innerHTML(), "", framework);
        assert.equal(
          await page.locator("#outside").textContent(),
          "Caller content",
          framework,
        );
        assert.deepEqual(errors, [], framework);
        await page.close();
      }
    } finally {
      await browser.close();
    }
  });
}
