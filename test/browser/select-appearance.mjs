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
  test(`${name}: picker selection and disabled option appearance`, async () => {
    const browser = await engine.launch();
    try {
      for (const theme of ["light", "dark"]) {
        const page = await browser.newPage({
          viewport: { width: 800, height: 600 },
        });
        await page.route("**/test/select-probe.html", (route) =>
          route.fulfill({
            contentType: "text/html",
            body: `<html lang="en"><link rel="stylesheet" href="/priv/aoife.css">
            <main class="aoife" data-theme="${theme}" style="padding:24px;min-height:500px">
            <select aria-label="Technology"><option>React</option><option selected>Reagent</option><option>Vue</option>
            <option disabled>Unavailable</option><optgroup label="Later" disabled><option>Grouped unavailable</option></optgroup></select>
            </main><script type="module">
            import { setupAutocompletes } from '/src/aoife/autocomplete_ffi.mjs';
            setupAutocompletes(document.querySelector('main'), new AbortController().signal)();
            window.ready = true;</script></html>`,
          }),
        );
        await page.goto(`${server.url}/test/select-probe.html`);
        await page.waitForFunction(() => window.ready);
        const picker = page.getByRole("combobox", { name: "Technology" });
        const nativePicker = await page.evaluate(() =>
          CSS.supports("appearance", "base-select"),
        );
        const disabledColours = await page.locator("main").evaluate((root) => {
          const swatch = document.createElement("span");
          swatch.style.cssText = "color:var(--muted);background:var(--panel)";
          root.append(swatch);
          const style = getComputedStyle(swatch);
          const colours = [style.color, style.backgroundColor];
          swatch.remove();
          return colours;
        });
        if (!nativePicker) {
          await picker.click();
          const popup = page.getByRole("listbox", { name: "Options" });
          await expect(
            popup.getByRole("group", { name: "Later" }).getByRole("option"),
          ).toHaveCount(1);
          await expect(popup.locator(".aoife-select-group-label")).toHaveText([
            "Later",
          ]);
          await expect(
            popup.locator(".aoife-autocomplete-description"),
          ).toHaveCount(0);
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
        const value = await picker.inputValue();
        await picker.click();
        const options = nativePicker
          ? picker
          : page.getByRole("listbox", { name: "Options" });
        for (const label of ["Unavailable", "Grouped unavailable"]) {
          const disabled = options.getByRole("option", {
            name: new RegExp(`^${label}(?: Later)?$`),
          });
          await expect(disabled).toBeDisabled();
          await disabled.hover({ force: true });
          await expect(disabled).toHaveCSS("opacity", "0.5");
          assert.notEqual(
            await disabled.evaluate(
              (el) => getComputedStyle(el, "::after").maskImage,
            ),
            "none",
            "disabled options have a lock marker as well as a colour change",
          );
          if (nativePicker) {
            assert.equal(
              await disabled.evaluate((el) => getComputedStyle(el).cursor),
              "not-allowed",
            );
            await expect(disabled).toHaveCSS("color", disabledColours[0]);
            await expect(disabled).toHaveCSS(
              "background-color",
              disabledColours[1],
            );
          } else {
            assert.equal(
              await disabled.evaluate((el) => getComputedStyle(el).opacity),
              "0.5",
            );
          }
          await disabled.click({ force: true });
          await expect(picker).toHaveValue(value);
        }
        await page.screenshot({
          path: `test-results/select-disabled-${name}-${theme}.png`,
        });
        await page.keyboard.press("Escape");
        await picker.click();
        await page.keyboard.press("End");
        await page.keyboard.press("Enter");
        await expect(picker).toHaveValue("Vue");
        await page.close();
      }
    } finally {
      await browser.close();
    }
  });
}
