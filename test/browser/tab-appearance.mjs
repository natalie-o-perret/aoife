import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { serve } from "./server.mjs";

const server = await serve();
test.after(() => server.close());
const engines = { chromium, firefox, webkit };
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  test(`${name}: selected tabs meet their panel border`, async () => {
    const browser = await engines[name].launch();
    try {
      for (const width of [1440, 320]) {
        const page = await browser.newPage({
          viewport: { width, height: 900 },
        });
        await page.goto(`${server.url}/test/keyboard.html`);
        await page.locator(".meridian-tabs").first().waitFor();
        for (const direction of ["ltr", "rtl"]) {
          await page.evaluate(
            (dir) => (document.documentElement.dir = dir),
            direction,
          );
          const positions = await page
            .locator('.meridian-tabs[data-orientation="horizontal"]')
            .evaluateAll((tabs) =>
              tabs.map((tabs) => {
                const list = tabs.querySelector('[role="tablist"]'),
                  selected = list.querySelector('[aria-selected="true"]');
                return {
                  list:
                    list.getBoundingClientRect().bottom -
                    parseFloat(getComputedStyle(list).borderBottomWidth),
                  tab: selected.getBoundingClientRect().bottom,
                };
              }),
            );
          assert.ok(positions.length > 0);
          for (const box of positions)
            assert.ok(
              Math.abs(box.list - box.tab) <= 1,
              `tab underline is separated from the panel by ${box.list - box.tab}px`,
            );
          const list = page
            .locator(
              '.meridian-tabs[data-orientation="horizontal"] [role="tablist"]',
            )
            .first();
          await list.getByRole("tab").first().press("End");
          const last = list.getByRole("tab").last();
          await expect(last).toBeFocused();
          await expect
            .poll(
              async () => {
                const tab = await last.boundingBox(),
                  bounds = await list.boundingBox();
                return Boolean(
                  tab &&
                  bounds &&
                  tab.x >= bounds.x - 1 &&
                  tab.x + tab.width <= bounds.x + bounds.width + 1,
                );
              },
              { message: "keyboard navigation reveals overflowing tabs" },
            )
            .toBe(true);
        }
        await page.close();
      }
    } finally {
      await browser.close();
    }
  });
}
