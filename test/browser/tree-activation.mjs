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
  test(`${name}: tree disclosure visibility and activation are configurable`, async () => {
    const browser = await { chromium, firefox, webkit }[name].launch();
    try {
      const page = await browser.newPage({ reducedMotion: "reduce" });
      await page.goto(`${server.url}/test/data.html`);
      await page.waitForFunction(() => window.meridianReady);
      const tree = page.getByRole("tree", {
        name: "Project files",
        exact: true,
      });
      const folder = tree.locator('[data-tree-id="files-src"]');
      const label = folder.locator(
        ":scope > .meridian-tree-row [data-tree-select]",
      );
      const toggle = folder.locator(
        ":scope > .meridian-tree-row [data-tree-expand]",
      );
      await tree.evaluate((el) => {
        el.dataset.treeToggles = "false";
        el.dataset.treeExpandOn = "single";
      });
      await expect(toggle).toBeHidden();
      await label.click();
      await expect(folder).toHaveAttribute("aria-expanded", "true");
      await expect(folder).toHaveAttribute("aria-selected", "true");
      await label.dblclick();
      await expect(folder).toHaveAttribute("aria-expanded", "false");
      await folder.focus();
      await folder.press("ArrowRight");
      await expect(folder).toHaveAttribute("aria-expanded", "true");
      await folder.press("ArrowLeft");
      await expect(folder).toHaveAttribute("aria-expanded", "false");
      await tree.evaluate((el) => {
        el.dataset.treeExpandOn = "double";
        el.dataset.treeToggles = "true";
      });
      await expect(toggle).toBeVisible();
      await label.click();
      await expect(folder).toHaveAttribute("aria-expanded", "false");
      await label.dblclick();
      await expect(folder).toHaveAttribute("aria-expanded", "true");
      assert.equal(await page.evaluate(() => getSelection().toString()), "");
    } finally {
      await browser.close();
    }
  });
}
