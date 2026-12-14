import assert from "node:assert/strict";

export async function treeConnectors(tree) {
  assert.equal(
    await tree
      .locator('[role="group"]')
      .first()
      .evaluate((el) => getComputedStyle(el).borderInlineStartWidth),
    "0px",
    "groups must not draw a line past their last child",
  );
  for (const id of ["files-readme", "files-locked"]) {
    const item = tree.locator(`[data-tree-id="${id}"]`);
    assert.equal(
      await item.evaluate((el) => getComputedStyle(el, "::before").content),
      "none",
      "last siblings have no full-height continuation",
    );
    const row = item.locator(":scope > .aoife-tree-row");
    assert.equal(
      await row
        .locator(".aoife-tree-spacer")
        .evaluate((node) => getComputedStyle(node).display),
      "none",
      "leaf indentation includes depth, not an unused toggle slot",
    );
    await row.evaluate((el) => (el.style.minBlockSize = "96px"));
    const line = await row.evaluate((el) => {
      const style = getComputedStyle(el, "::before");
      return {
        vertical: style.borderInlineStartStyle,
        horizontal: style.borderBlockEndStyle,
        end: parseFloat(style.top) + parseFloat(style.height),
        middle: el.getBoundingClientRect().height / 2,
      };
    });
    assert.equal(line.vertical, "dashed");
    assert.equal(line.horizontal, "dashed");
    assert.ok(
      Math.abs(line.end - line.middle) <= 1,
      "the elbow ends halfway down even a tall row",
    );
  }
  assert.equal(
    await tree
      .locator('[data-tree-id="files-src"]')
      .evaluate(
        (el) => getComputedStyle(el, "::before").borderInlineStartStyle,
      ),
    "dashed",
    "a parent continues to its next sibling",
  );
}
