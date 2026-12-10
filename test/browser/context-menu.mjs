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
  test(`${name}: a held right-click does not dismiss its own context menu`, async () => {
    const browser = await { chromium, firefox, webkit }[name].launch();
    try {
      const page = await browser.newPage();
      page.on("pageerror", (error) =>
        console.error(`${name}: ${error.message}`),
      );
      await page.goto(`${server.url}/test/data.html`);
      await page.waitForFunction(() => window.meridianReady);
      const target = page.getByRole("button", {
        name: "Context target",
        exact: true,
      });
      const popup = page.locator("#context");
      await target.scrollIntoViewIfNeeded();
      const box = await target.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down({ button: "right" });
      // Let the opening render finish while the mouse is still held.
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      await page.mouse.up({ button: "right" });
      await expect(popup).toBeVisible();
      await expect(
        popup.getByRole("menuitem", {
          name: "Unavailable command",
          exact: true,
        }),
      ).toHaveCount(0);
      await expect(popup.getByRole("menuitem").first()).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(popup).toBeHidden();
      await expect(target).toBeFocused();
      await target.press("Shift+F10");
      await expect(popup).toBeVisible();
      await page.getByRole("heading").first().click();
      await expect(popup).toBeHidden();
      assert.equal(await popup.getAttribute("data-open"), "false");
      const unavailable = page.getByRole("button", {
        name: "Unavailable context target",
        exact: true,
      });
      await unavailable.click({ button: "right" });
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      await expect(popup).toBeHidden();
      await expect(page.locator("#unavailable-context")).toHaveCount(0);
      await unavailable.press("Shift+F10");
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      await expect(popup).toBeHidden();
      await expect(page.locator("#unavailable-context")).toHaveCount(0);
    } finally {
      await browser.close();
    }
  });
}
