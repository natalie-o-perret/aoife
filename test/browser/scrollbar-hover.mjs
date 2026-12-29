import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { serve } from "./server.mjs";
import { scrollbarBenchmark } from "./scrollbar-benchmark.mjs";
import { scrollbarOwnership } from "./scrollbar-ownership.mjs";
import { scrollbarFocus } from "./scrollbar-focus.mjs";
import { scrollbarPosition } from "./scrollbar-position.mjs";
import { scrollbarSelection } from "./scrollbar-selection.mjs";
import { scrollbarFrameFocus } from "./scrollbar-frame-focus.mjs";

const server = await serve(process.cwd());
test.after(() => server.close());
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  test(`${name}: scrollbar hover, drag, keyboard and native fallback`, async () => {
    const browser = await { chromium, firefox, webkit }[name].launch();
    try {
      const page = await browser.newPage({ reducedMotion: "reduce" });
      await page.route("**/test/scrollbars.html", (route) =>
        route.fulfill({
          contentType: "text/html",
          body: `<!doctype html>
      <html class="aoife-page"><link rel="stylesheet" href="/priv/aoife.css"><body>
      <main class="aoife" data-theme="dark" style="min-height:2200px">
      <div class="aoife-scroll-area" tabindex="0" style="height:200px;width:300px;position:relative">
      <div id="content" style="height:1200px;width:800px">Content</div></div>
      <div id="fitting-scroll-area" class="aoife-scroll-area" style="height:100px;width:200px">Short content</div></main>
      <script type="module">import { mountScrollbars } from '/src/aoife/scrollbars_loader_ffi.mjs';
      window.bars = mountScrollbars(document.querySelector('main'));window.ready = true;</script></html>`,
        }),
      );
      await page.goto(`${server.url}/test/scrollbars.html`);
      await page.waitForFunction(() => window.ready);
      const area = page.locator(".aoife-scroll-area").first();
      if (name === "firefox") {
        const thumb = area.locator(
          ".os-scrollbar-vertical .os-scrollbar-handle",
        );
        await expect(thumb).toBeVisible();
        await expect(thumb).toHaveCSS("width", "4px");
        const timing = await scrollbarBenchmark(page, thumb);
        assert.ok(
          timing.p95 <= 100,
          `scrollbar hover p95 ${timing.p95}ms exceeds 100ms`,
        );
        await thumb.hover();
        await expect(thumb).toHaveCSS("width", "6px");
        const bounds = await thumb.boundingBox();
        await page.mouse.move(
          bounds.x + bounds.width / 2,
          bounds.y + bounds.height / 2,
        );
        await page.mouse.down();
        await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + 100, {
          steps: 5,
        });
        await page.mouse.up();
        assert.ok(await area.evaluate((el) => el.scrollTop > 100));
        await area.evaluate((el) =>
          el.replaceChildren(document.querySelector("#content")),
        );
        await expect(thumb).toBeVisible();
        await expect(thumb).toHaveCount(1);
        await scrollbarFocus(page, area);
        await scrollbarPosition(page);
        await scrollbarSelection(page);
        await scrollbarFrameFocus(page);
        await area.focus();
        await page.keyboard.press("Home");
        await page.keyboard.press("ArrowDown");
        await expect
          .poll(() => area.evaluate((el) => el.scrollTop))
          .toBeGreaterThan(0);
        assert.ok(
          await page
            .locator("#content")
            .evaluate((el) =>
              el.parentElement.classList.contains("aoife-scroll-area"),
            ),
        );
        await page.evaluate(() => window.scrollTo(0, 300));
        assert.ok(await page.evaluate(() => window.scrollY >= 300));
        await page.emulateMedia({ forcedColors: "active" });
        await expect(page.locator(".aoife-scrollbar")).toHaveCount(0);
        await page.emulateMedia({ forcedColors: "none" });
        await expect(thumb).toBeVisible();
        await scrollbarOwnership(page);
      } else {
        await expect(page.locator(".aoife-scrollbar")).toHaveCount(0);
      }
      await page.evaluate(() => bars.dispose());
      await expect(page.locator(".aoife-scrollbar")).toHaveCount(0);
      await expect(area).not.toHaveAttribute("data-overlayscrollbars");
    } finally {
      await browser.close();
    }
  });
}
