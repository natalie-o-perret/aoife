import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { serve } from "./server.mjs";
import { openPreview } from "../site/preview-navigation.mjs";

const server = await serve("dist", "/aoife/");
test.after(() => server.close());
const fields = [
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "minHeight",
  "borderRadius",
  "color",
  "backgroundColor",
  "fontSize",
  "fontWeight",
  "gap",
  "outlineStyle",
  "outlineWidth",
];
async function appearance(button) {
  return button.evaluate(async (node, fields) => {
    const style = getComputedStyle(node);
    void style.backgroundColor;
    await Promise.all(
      node
        .getAnimations()
        .map((animation) => animation.finished.catch(() => {})),
    );
    return Object.fromEntries(
      fields.map((field) => [field, getComputedStyle(node)[field]]),
    );
  }, fields);
}

for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  for (const width of [1440, 320]) {
    test(`${name} ${width}px: TreeTable and Table share header button styling`, async () => {
      const browser = await { chromium, firefox, webkit }[name].launch();
      try {
        const page = await browser.newPage({
          viewport: { width, height: 1000 },
          colorScheme: width === 320 ? "dark" : "light",
        });
        await page.goto(`${server.url}/aoife/`);
        if (width === 320)
          await page.getByRole("button", { name: "RTL", exact: true }).click();
        const styles = [];
        let treeButton, treeFrame;
        for (const [id, label] of [
          ["table", "Project"],
          ["treetable", "Name"],
        ]) {
          const frame = await openPreview(page, id);
          const button = frame.getByRole("button", {
            name: label,
            exact: true,
          });
          await page.mouse.move(0, 0);
          const idle = await appearance(button);
          await button.hover();
          const hover = await appearance(button);
          await page.screenshot({
            path: `test-results/header-style-${id}-${name}-${width}-${process.env.STAGE ?? "after"}.png`,
          });
          await page.mouse.move(0, 0);
          await button.focus();
          await button.press("Tab");
          await page.keyboard.press("Shift+Tab");
          await expect(button).toBeFocused();
          styles.push({ idle, hover, focus: await appearance(button) });
          if (id === "treetable") {
            treeButton = button;
            treeFrame = frame;
          }
        }
        assert.deepEqual(
          styles[1],
          styles[0],
          "TreeTable must use Table's idle, hover and keyboard-focus styles",
        );
        for (const hint of [
          "Sort Name ascending",
          "Sort Name descending",
          "Restore original order for Name",
        ]) {
          await expect(treeButton).toHaveAttribute("data-tooltip", hint);
          await treeButton.click();
        }
        assert.ok(
          await treeFrame
            .locator("tbody tr")
            .first()
            .evaluate((node) => node.getBoundingClientRect().height <= 49),
          "tree rows stay compact",
        );
      } finally {
        await browser.close();
      }
    });
  }
}
