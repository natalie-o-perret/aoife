import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { serve } from "../browser/server.mjs";

const server = await serve("examples/adapters/dist");
test.after(() => server.close());
const engines = { chromium, firefox, webkit };
const adapters = (
  process.env.ADAPTER ?? "vanilla,react,vue,angular,reagent,reagent2"
).split(",");
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  test(`${name}: native dialogs drag, clamp, reset and remount`, async () => {
    const browser = await engines[name].launch();
    try {
      for (const adapter of adapters) {
        for (const zoom of [1, 1.5, 2]) {
          const page = await browser.newPage({
            viewport: { width: 1440, height: 1000 },
            reducedMotion: "reduce",
          });
          const errors = [];
          page.on("pageerror", (error) => errors.push(error.message));
          await page.goto(`${server.url}/${adapter}/`);
          await page.evaluate((zoom) => {
            document.documentElement.style.zoom = String(zoom);
          }, zoom);
          const opener = page.getByRole("button", {
            name: "Open dialog",
            exact: true,
          });
          const dialog = page.getByRole("dialog", {
            name: "Example dialog",
            exact: true,
          });
          for (let attempt = 0; attempt < 2; attempt++) {
            await opener.click();
            await dialog.waitFor();
            const close = dialog.getByRole("button", {
              name: "Close Example dialog",
              exact: true,
            });
            if (
              await close.evaluate((element) =>
                element.classList.contains("icon-button"),
              )
            ) {
              await expect(close).toHaveCSS("font-size", "24px");
              const target = await close.boundingBox();
              assert.ok(
                target.width >= 42 * zoom && target.height >= 42 * zoom,
              );
            }
            const before = await dialog.boundingBox();
            const header = await dialog
              .locator(".meridian-dialog-header")
              .boundingBox();
            await page.mouse.move(header.x + 32, header.y + header.height / 2);
            await page.mouse.down();
            await page.mouse.move(
              header.x + 120,
              header.y + header.height / 2 + 44,
              { steps: 4 },
            );
            await page.mouse.up();
            const after = await dialog.boundingBox();
            assert.ok(
              Math.abs(after.x - before.x - 88) <= 2,
              `${adapter}: dragging moves the dialog horizontally`,
            );
            assert.ok(
              Math.abs(after.y - before.y - 44) <= 2,
              `${adapter}: dragging moves the dialog vertically`,
            );
            await page.mouse.move(
              header.x + 120,
              header.y + header.height / 2 + 44,
            );
            await page.mouse.down();
            await page.mouse.move(1439, 999);
            await page.mouse.up();
            const clamped = await dialog.boundingBox();
            assert.ok(
              clamped.x >= -1 &&
                clamped.y >= -1 &&
                clamped.x + clamped.width <= 1441 &&
                clamped.y + clamped.height <= 1001,
              `${adapter}: the whole dialog stays reachable`,
            );
            await page.keyboard.press("Escape");
            await dialog.waitFor({ state: "hidden" });
            await expect
              .poll(
                () =>
                  page
                    .locator("dialog.meridian-dialog")
                    .evaluate((el) => el.style.translate),
                { message: `${adapter}: closing resets the offset` },
              )
              .toBe("");
          }
          const show = page.getByRole("checkbox", {
            name: "Show widgets",
            exact: true,
          });
          await opener.click();
          await dialog.waitFor();
          const header = await dialog
            .locator(".meridian-dialog-header")
            .boundingBox();
          await page.mouse.move(header.x + 32, header.y + 20);
          await page.mouse.down();
          await show.evaluate((el) => el.click());
          await dialog.waitFor({ state: "detached" });
          await page.mouse.move(header.x + 120, header.y + 60);
          await page.mouse.up();
          await show.check();
          await opener.click();
          await dialog.waitFor();
          assert.equal(await dialog.evaluate((el) => el.style.translate), "");
          await page.keyboard.press("Escape");
          assert.deepEqual(errors, [], adapter);
          await page.close();
        }
      }
    } finally {
      await browser.close();
    }
  });
}
