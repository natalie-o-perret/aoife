import assert from "node:assert/strict";
import { expect } from "playwright/test";

export async function treeControls(page, tree) {
  await tree.evaluate((el) => {
    for (const [name, value] of Object.entries({
      "--tree-expand-symbol": '"▸"',
      "--tree-collapse-symbol": '"▾"',
      "--tree-toggle-size": "40px",
      "--tree-toggle-box-size": "24px",
      "--tree-toggle-font-size": "14px",
      "--tree-toggle-border-width": "2px",
      "--tree-toggle-radius": "6px",
      "--tree-toggle-colour": "rgb(10, 80, 120)",
      "--tree-box-colour": "rgb(60, 90, 130)",
    }))
      el.style.setProperty(name, value);
  });
  const folder = tree.locator('[data-tree-id="files-src"]');
  const toggle = folder.locator(
    ":scope > .meridian-tree-row [data-tree-expand]",
  );
  const style = await toggle.evaluate((el) => {
    const box = getComputedStyle(el, "::before"),
      glyph = getComputedStyle(el, "::after");
    return {
      target: el.getBoundingClientRect().width,
      size: box.width,
      border: box.borderWidth,
      radius: box.borderRadius,
      borderColour: box.borderColor,
      colour: glyph.color,
      font: glyph.fontSize,
      content: glyph.content,
    };
  });
  assert.equal(style.target, 40);
  assert.equal(style.size, "24px");
  assert.equal(style.border, "2px");
  assert.equal(style.radius, "6px");
  assert.equal(style.borderColour, "rgb(60, 90, 130)");
  assert.equal(style.colour, "rgb(10, 80, 120)");
  assert.equal(style.font, "14px");
  assert.ok(style.content.includes("▸"));
  await toggle.click();
  await expect(folder).toHaveAttribute("aria-expanded", "true");
  assert.ok(
    await toggle.evaluate((el) =>
      getComputedStyle(el, "::after").content.includes("▾"),
    ),
  );
  await folder.focus();
  await folder.press(
    (await page.evaluate(() => document.documentElement.dir === "rtl"))
      ? "ArrowRight"
      : "ArrowLeft",
  );
  await expect(folder).toHaveAttribute("aria-expanded", "false");
  await expect(folder).toHaveAccessibleName("src");
}
