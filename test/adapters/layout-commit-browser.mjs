import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";
import { chromium, firefox, webkit } from "playwright";

const bundle = await build({
  entryPoints: ["test/adapters/layout-commit-fixture.mjs"],
  bundle: true,
  write: false,
  format: "esm",
});
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  test(`${name}: React-owned DOM is current during the parent layout effect`, async () => {
    const browser = await { chromium, firefox, webkit }[name].launch();
    try {
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.setContent('<div id="host"></div>');
      await page.addScriptTag({
        type: "module",
        content: bundle.outputFiles[0].text,
      });
      await page.waitForFunction(() => window.layoutSnapshots?.length);
      assert.deepEqual(await page.evaluate(() => layoutSnapshots), [
        { view: "Count 0", code: "const count = 0;" },
      ]);
      await page.getByRole("button", { name: "Count 0", exact: true }).click();
      await page.waitForFunction(() => layoutSnapshots.length === 2);
      assert.deepEqual(await page.evaluate(() => layoutSnapshots[1]), {
        view: "Count 1",
        code: "const count = 1;",
      });
      await page.evaluate(() => stopFixture());
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
}
