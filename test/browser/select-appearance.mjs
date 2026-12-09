import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { serve } from "./server.mjs";

const server = await serve(process.cwd());
test.after(() => server.close());
await mkdir("test-results", { recursive: true });
const engines = { chromium, firefox, webkit };
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  const engine = engines[name];
  assert.ok(engine, `Unknown browser: ${name}`);
  test(`${name}: selected and active picker options stay distinct`, async () => {
    const browser = await engine.launch();
    try {
      for (const theme of ["light", "dark"]) {
        const page = await browser.newPage({
          viewport: { width: 800, height: 600 },
        });
        await page.route("**/test/select-probe.html", (route) =>
          route.fulfill({
            contentType: "text/html",
            body: `<html lang="en"><link rel="stylesheet" href="/priv/meridian-ui.css">
            <main class="meridian-ui" data-theme="${theme}" style="padding:24px;min-height:500px">
            <select aria-label="Technology"><option>React</option><option selected>Reagent</option><option>Vue</option></select>
            </main><script type="module">
            import { setupAutocompletes } from '/src/meridian_ui/autocomplete_ffi.mjs';
            setupAutocompletes(document.querySelector('main'), new AbortController().signal)();
            window.ready = true;</script></html>`,
          }),
        );
        await page.goto(`${server.url}/test/select-probe.html`);
        await page.waitForFunction(() => window.ready);
        const picker = page.getByRole("combobox", { name: "Technology" });
        if (
          !(await page.evaluate(() =>
            CSS.supports("appearance", "base-select"),
          ))
        ) {
          await picker.click();
          const popup = page.getByRole("listbox", { name: "Options" });
          const selected = popup.getByRole("option", {
            name: "Reagent",
            exact: true,
          });
          const hovered = popup.getByRole("option", {
            name: "React",
            exact: true,
          });
          await hovered.hover();
          await page.screenshot({
            path: `test-results/select-${name}-${theme}.png`,
          });
          await expect(selected).toHaveAttribute("aria-selected", "true");
          await expect(hovered).toHaveAttribute("aria-selected", "false");
          await expect(hovered).toHaveAttribute("data-active", "true");
          assert.notEqual(
            await selected.evaluate(
              (el) => getComputedStyle(el).backgroundColor,
            ),
            await hovered.evaluate(
              (el) => getComputedStyle(el).backgroundColor,
            ),
          );
          assert.notEqual(
            await selected.evaluate(
              (el) => getComputedStyle(el, "::after").content,
            ),
            "none",
          );
          assert.equal(
            await picker.evaluate((el) => getComputedStyle(el).appearance),
            "none",
          );
          assert.notEqual(
            await picker.evaluate((el) => getComputedStyle(el).backgroundImage),
            "none",
          );
          await picker.press("Escape");
          await expect(picker).toHaveValue("Reagent");
          await picker.click();
          await picker.press("Home");
          await picker.press("Enter");
          await expect(picker).toHaveValue("React");
          await expect(popup).toHaveCount(0);
          await expect(picker).toBeFocused();
        }
        await page.close();
      }
    } finally {
      await browser.close();
    }
  });
}
