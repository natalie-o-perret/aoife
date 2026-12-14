import assert from "node:assert/strict";
import { expect } from "playwright/test";

export async function treeTableConnectors(frame) {
  for (const id of [
    "root-readme",
    "root-html",
    "button-source",
    "palette",
    "preview",
  ]) {
    const gap = await frame
      .locator(`[data-tree-row="${id}"] th`)
      .evaluate((cell) => {
        const style = getComputedStyle(cell, "::after");
        const icon = cell
          .querySelector(".aoife-icon, .aoife-pack-icon")
          .getBoundingClientRect();
        const box = cell.getBoundingClientRect();
        const start =
          getComputedStyle(cell).direction === "rtl"
            ? box.right - icon.right
            : icon.left - box.left;
        return {
          distance:
            start -
            parseFloat(style.insetInlineStart) -
            parseFloat(style.width),
          border: style.borderBlockStartWidth,
        };
      });
    assert.equal(
      gap.border,
      "1px",
      `${id}: root and nested connectors are visible`,
    );
    assert.ok(
      Math.abs(gap.distance) <= 1,
      `${id}: connector gap ${gap.distance}px`,
    );
  }
  await expect(
    frame.locator('[data-tree-row="button-source"] [data-tree-guide="0"]'),
  ).toHaveCount(1);
  await expect(
    frame.locator('[data-tree-row="schema"] [data-tree-guide="0"]'),
  ).toHaveCount(0);
}
