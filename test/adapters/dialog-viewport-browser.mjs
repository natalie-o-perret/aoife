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

async function fits(page, dialog) {
  await expect
    .poll(
      async () => {
        const box = await dialog.boundingBox();
        const { width, height } = page.viewportSize();
        return (
          box.x >= -1 &&
          box.y >= -1 &&
          box.x + box.width <= width + 1 &&
          box.y + box.height <= height + 1
        );
      },
      { message: "wide, tall dialogs stay wholly inside the zoomed viewport" },
    )
    .toBe(true);
  assert.ok(
    await dialog
      .locator(".aoife-dialog-content")
      .evaluate((element) => element.scrollHeight > element.clientHeight),
    "tall content scrolls without hiding the dialog header",
  );
}

for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  test(`${name}: native dialogs fit zoomed and resized viewports`, async () => {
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
            const dialog = document.querySelector("dialog.aoife-dialog");
            dialog.style.inlineSize = "80rem";
            const content = document.createElement("p");
            content.style.blockSize = "80rem";
            content.textContent = "Long dialog content";
            dialog.querySelector(".aoife-dialog-content").append(content);
          }, zoom);
          const opener = page.getByRole("button", {
            name: "Open dialog",
            exact: true,
          });
          const dialog = page.getByRole("dialog", {
            name: "Example dialog",
            exact: true,
          });
          await opener.click();
          await fits(page, dialog);
          await page.setViewportSize({ width: 320, height: 700 });
          await fits(page, dialog);
          await dialog
            .getByRole("button", { name: "Close Example dialog", exact: true })
            .click();
          await expect(dialog).toBeHidden();
          await opener.click();
          await fits(page, dialog);
          await page.keyboard.press("Escape");
          await expect(dialog).toBeHidden();
          assert.deepEqual(errors, [], adapter);
          await page.close();
        }
      }
    } finally {
      await browser.close();
    }
  });
}
