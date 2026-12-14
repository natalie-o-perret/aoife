import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { mkdir } from "node:fs/promises";
import { serve } from "./server.mjs";

const server = await serve();
test.after(() => server.close());
await mkdir("test-results", { recursive: true });
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  for (const width of [1440, 320]) {
    test(`${name} ${width}px: compact tree table with one hover surface`, async () => {
      const browser = await { chromium, firefox, webkit }[name].launch();
      try {
        const page = await browser.newPage({
          viewport: { width, height: 900 },
        });
        await page.goto(`${server.url}/test/data.html`);
        await page.waitForFunction(() => window.aoifeReady);
        if (width === 320) {
          await page
            .getByRole("button", { name: "Toggle theme", exact: true })
            .click();
          await page.evaluate(() => (document.documentElement.dir = "rtl"));
        }
        const table = page.locator(".aoife-tree-table");
        assert.equal(
          await table
            .locator(".aoife-tree-spacer")
            .first()
            .evaluate((node) => getComputedStyle(node).display),
          "none",
          "leaves do not reserve an unused toggle slot",
        );
        const toggle = table.locator("[data-tree-table-toggle]").first();
        await toggle.hover();
        await table.screenshot({
          path: `test-results/tree-table-${process.env.STAGE ?? "after"}-${name}-${width}.png`,
        });
        const style = await toggle.evaluate((node) => {
          const button = getComputedStyle(node);
          return {
            background: button.backgroundColor,
            colour: button.color,
            rowColour: getComputedStyle(node.closest("th")).color,
            rowHeight: node.closest("tr").getBoundingClientRect().height,
            targetHeight: node.getBoundingClientRect().height,
          };
        });
        assert.equal(style.background, "rgba(0, 0, 0, 0)");
        assert.equal(style.colour, style.rowColour);
        assert.ok(style.rowHeight <= 49, `row height: ${style.rowHeight}`);
        assert.ok(style.targetHeight >= 24, "keep an accessible click target");
        await page.mouse.down();
        assert.equal(
          await toggle.evaluate((el) => getComputedStyle(el).transform),
          "none",
        );
        await page.mouse.move(0, 0);
        await page.mouse.up();
        await toggle.focus();
        await toggle.press("Tab");
        await page.keyboard.press("Shift+Tab");
        await expect(toggle).toBeFocused();
        assert.equal(
          await toggle.evaluate((el) => getComputedStyle(el).outlineStyle),
          "solid",
        );
        const expanded = await toggle.getAttribute("aria-expanded");
        await toggle.press("Enter");
        await expect(toggle).toHaveAttribute(
          "aria-expanded",
          expanded === "true" ? "false" : "true",
        );
        await toggle.press("Space");
        await expect(toggle).toHaveAttribute("aria-expanded", expanded);
      } finally {
        await browser.close();
      }
    });
  }
}
