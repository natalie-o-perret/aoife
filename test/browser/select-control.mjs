import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { serve } from "./server.mjs";
import { selectControlFixture } from "./select-control-fixture.mjs";

const server = await serve(process.cwd());
test.after(() => server.close());
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  test(`${name}: scoped select lifecycle, updates and page scrollbars`, async () => {
    const browser = await { chromium, firefox, webkit }[name].launch();
    try {
      for (const theme of ["light", "dark"]) {
        const page = await browser.newPage();
        await page.route("**/test/select-control.html", (route) =>
          route.fulfill({
            contentType: "text/html",
            body: selectControlFixture(theme),
          }),
        );
        await page.goto(`${server.url}/test/select-control.html`);
        await page.waitForFunction(() => window.ready);
        const select = page.getByLabel("Scoped", { exact: true });
        await expect(
          page.getByRole("combobox", { name: "Untouched" }),
        ).not.toHaveAttribute("data-aoife-select-ready");
        await expect(page.locator("input")).toHaveAttribute(
          "list",
          "suggestions",
        );
        await expect(select.locator("option")).toHaveCount(41);
        const native = await page.evaluate(() =>
          CSS.supports("appearance", "base-select"),
        );
        if (!native) {
          await select.click();
          const popup = page.getByRole("listbox", { name: "Options" });
          await expect(popup).toBeVisible();
          await expect(
            popup.getByRole("option", { name: "Locked", exact: true }),
          ).toBeDisabled();
          await page.evaluate(() => {
            document.querySelector("select").value = "20";
            control.update();
          });
          await expect(
            popup.getByRole("option", { name: "20", exact: true }),
          ).toHaveAttribute("aria-selected", "true");
          await select.press("End");
          await select.press("Enter");
          await expect(select).toHaveValue("39");
          await select.click();
          await page.evaluate(() => {
            document.querySelector("select").size = 2;
            control.update();
          });
          await expect(popup).toHaveCount(0);
          await expect(select).not.toHaveAttribute("data-aoife-select-ready");
          await page.evaluate(() => {
            document.querySelector("select").size = 0;
            control.update();
          });
          await select.click();
          await expect(popup).toBeVisible();
          await page.locator("fieldset").evaluate((el) => (el.disabled = true));
          await expect(popup).toHaveCount(0);
          await expect(select).toBeDisabled();
          await page
            .locator("fieldset")
            .evaluate((el) => (el.disabled = false));
          await select.click();
          await expect(popup).toBeVisible();
        }
        if (name === "firefox") {
          assert.notEqual(
            await page
              .locator("html")
              .evaluate((el) => getComputedStyle(el).scrollbarColor),
            "auto",
          );
        }
        await page.evaluate(() => control.dispose());
        await expect(page.locator(".aoife-select-popup")).toHaveCount(0);
        await expect(select).not.toHaveAttribute("data-aoife-select-ready");
        await expect(select).not.toHaveAttribute("role");
        await expect(select.locator("option")).toHaveCount(41);
        await page.close();
      }
    } finally {
      await browser.close();
    }
  });
}
