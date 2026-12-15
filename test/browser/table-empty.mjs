import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { serve } from "./server.mjs";

const server = await serve();
test.after(() => server.close());
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  test(`${name}: empty messages update as safe text and respect widget ownership`, async () => {
    const browser = await { chromium, firefox, webkit }[name].launch();
    try {
      const page = await browser.newPage();
      await page.route("**/empty-fixture", (route) =>
        route.fulfill({
          contentType: "text/html",
          body: `<!doctype html><link rel="stylesheet" href="/priv/aoife.css"><div id="empty-root" class="aoife"><section id="table" data-aoife-table-empty-message="No projects"><p role="status" data-aoife-table-empty="true">No data</p><div class="aoife"><p id="nested" role="status" data-aoife-table-empty="true">No data</p></div></section><p id="default" role="status" data-aoife-table-empty="true">No data</p></div>`,
        }),
      );
      await page.goto(`${server.url}/empty-fixture`);
      await page.evaluate(async () => {
        const { mount } = await import("/src/aoife/browser_ffi.mjs");
        window.disposeEmpty = mount(
          "empty-root",
          () => {},
          () => {},
          () => {},
        );
      });
      const message = page.locator("#table > [data-aoife-table-empty]");
      await expect(message).toHaveText("No projects");
      await expect(page.locator("#nested, #default")).toHaveText([
        "No data",
        "No data",
      ]);
      await page
        .locator("#table")
        .evaluate(
          (node) => (node.dataset.aoifeTableEmptyMessage = "<b>No matches</b>"),
        );
      await expect(message).toHaveText("<b>No matches</b>");
      assert.equal(await message.locator("b").count(), 0);
      await page
        .locator("#table")
        .evaluate((node) =>
          node.removeAttribute("data-aoife-table-empty-message"),
        );
      await expect(message).toHaveText("No data");
      await page.evaluate(() => disposeEmpty());
    } finally {
      await browser.close();
    }
  });
}
