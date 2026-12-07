import assert from "node:assert/strict";
import { expect } from "playwright/test";

export async function layoutChecks(browser, base) {
  for (const [width, direction, motion] of [
    [1440, "ltr", "no-preference"],
    [1440, "rtl", "no-preference"],
    [390, "ltr", "no-preference"],
    [320, "rtl", "reduce"],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: motion,
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    try {
      await page.goto(
        `${base}preview.html?component=applayout&theme=dark&dir=${direction}`,
      );
      const root = page.locator("#layout-demo");
      await expect(root).toHaveAttribute("data-theme", "dark");
      const bar = root.locator(".topbar");
      const drawer = root.locator(".drawer-panel");
      const menu = root.getByRole("button", {
        name: "Toggle navigation",
        exact: true,
      });
      const main = root.locator("main");
      const rootBox = await root.boundingBox();
      const barBox = await bar.boundingBox();
      assert.equal(barBox.x, rootBox.x);
      assert.equal(barBox.width, rootBox.width);
      await drawer.evaluate((node) => {
        window.drawerTransitions = [];
        node.addEventListener("transitionrun", (event) =>
          window.drawerTransitions.push(event.propertyName),
        );
      });
      if (width > 800) {
        await expect(drawer).toBeVisible();
        const theme = root.getByRole("button", {
          name: "Toggle preview theme",
          exact: true,
        });
        await theme.focus();
        await page.keyboard.press("Escape");
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
        await expect(menu).toHaveAttribute("aria-expanded", "true");
        await expect(theme).toBeFocused();
        const openWidth = (await main.boundingBox()).width;
        await menu.click();
        await expect(drawer).toBeHidden();
        assert.equal(
          Math.round((await main.boundingBox()).width - openWidth),
          280,
        );
        await menu.click();
        await page.waitForFunction(
          () =>
            getComputedStyle(document.querySelector(".drawer-panel"))
              .transform === "none",
        );
        assert.equal(
          (await drawer.boundingBox()).y,
          (await bar.boundingBox()).y + barBox.height,
        );
      } else {
        await expect(drawer).toBeHidden();
        await menu.click();
        const dialog = root.getByRole("dialog", {
          name: "Navigation",
          exact: true,
        });
        await expect(dialog).toBeVisible();
        await page.waitForFunction(
          () =>
            getComputedStyle(document.querySelector(".drawer-panel"))
              .transform === "none",
        );
        assert.equal(await main.evaluate((node) => node.inert), true);
        assert.equal(
          (await root.locator(".drawer-backdrop").boundingBox()).y,
          barBox.y + barBox.height,
        );
        await menu.focus();
        await page.keyboard.press("Shift+Tab");
        await expect(
          root.getByRole("button", { name: "Settings", exact: true }),
        ).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(menu).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(drawer).toBeHidden();
        await expect(menu).toBeFocused();
        assert.equal(await main.evaluate((node) => node.inert), false);
        await menu.click();
        await root
          .getByRole("button", { name: "Settings", exact: true })
          .click();
        await expect(drawer).toBeHidden();
        await expect(menu).toBeFocused();
        await expect(
          main.getByRole("heading", { name: "Settings", exact: true }),
        ).toBeVisible();
      }
      if (motion === "reduce") {
        assert.equal(
          await drawer.evaluate(
            (node) => getComputedStyle(node).transitionDuration,
          ),
          "0s",
        );
      } else {
        assert.ok(
          (await page.evaluate(() => window.drawerTransitions)).includes(
            "transform",
          ),
        );
      }
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      assert.deepEqual(errors, []);
      await page.screenshot({
        path: `test-results/layout-${browser.browserType().name()}-${width}-${direction}.png`,
        fullPage: true,
      });
      if (width === 1440 && direction === "ltr") {
        await page.setViewportSize({ width: 800, height: 900 });
        await expect(drawer).toBeHidden();
        await expect(menu).toHaveAttribute("aria-expanded", "false");
        await page.setViewportSize({ width: 801, height: 900 });
        await expect(drawer).toBeVisible();
        await expect(menu).toHaveAttribute("aria-expanded", "true");
        await expect(root.getByRole("dialog")).toHaveCount(0);
      }
    } finally {
      await page.close();
    }
  }
}
