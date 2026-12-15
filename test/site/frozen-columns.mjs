import assert from "node:assert/strict";
import { expect } from "playwright/test";

export async function frozenColumns(frame, properties, last) {
  const first = frame.locator('thead [data-column-id="name"]');
  const end = frame.locator(`thead [data-column-id="${last}"]`);
  const startField = properties.getByLabel(
    "Frozen start columns (IDs, comma-separated)",
    { exact: true },
  );
  const endField = properties.getByLabel(
    "Frozen end columns (IDs, comma-separated)",
    { exact: true },
  );
  for (const [field, id, header, side] of [
    [startField, "name", first, "start"],
    [endField, last, end, "end"],
  ]) {
    await field.fill(id);
    await field.press("Tab");
    await expect(header).toHaveAttribute("data-column-frozen", side);
    await expect(
      frame.locator(`tbody [data-column-frozen="${side}"]`).first(),
    ).toBeVisible();
    await frame.locator("table").evaluate((node) => {
      // Each frozen column must fit inside the viewport being tested.
      node.style.tableLayout = "fixed";
      const headers = [...node.tHead.rows[0].cells];
      node.style.inlineSize = `${40 + (headers.length - 1) * 220}px`;
      for (const header of headers)
        header.style.inlineSize = header.dataset.columnId ? "220px" : "40px";
    });
    await frame.locator(".aoife-table-scroll").evaluate((node) => {
      node.style.maxWidth = "350px";
      node.scrollLeft = 0;
    });
    await expect
      .poll(() =>
        header.evaluate((node) => {
          const side = node.dataset.columnFrozen;
          const cells = [...node.parentElement.cells];
          const peers =
            side === "start"
              ? cells.slice(0, node.cellIndex)
              : cells.slice(node.cellIndex + 1);
          const expected = peers
            .filter((cell) => cell.dataset.columnFrozen === side)
            .reduce((sum, cell) => sum + cell.getBoundingClientRect().width, 0);
          return Math.abs(
            parseFloat(node.style.getPropertyValue("--aoife-frozen-offset")) -
              expected,
          );
        }),
      )
      .toBeLessThan(1);
    const position = () =>
      header.evaluate((node) => {
        const box = node.getBoundingClientRect();
        const scroll = node
          .closest(".aoife-table-scroll")
          .getBoundingClientRect();
        const rtl = getComputedStyle(node).direction === "rtl";
        const fromRight = (node.dataset.columnFrozen === "end") !== rtl;
        // Sticky columns follow their viewport, not the parent iframe's page position.
        return fromRight ? scroll.right - box.right : box.left - scroll.left;
      });
    const before = await position();
    await frame
      .locator(".aoife-table-scroll")
      .evaluate(
        (node) =>
          (node.scrollLeft =
            getComputedStyle(node).direction === "rtl" ? -80 : 80),
      );
    const after = await position();
    assert.ok(
      await frame
        .locator(".aoife-table-scroll")
        .evaluate((node) => Math.abs(node.scrollLeft) > 0),
      "the table actually scrolled",
    );
    assert.ok(
      Math.abs(before - after) < 1,
      `${side} column stays fixed in its viewport: ${before} -> ${after}`,
    );
    await field.fill("");
    await field.press("Tab");
    await expect(header).not.toHaveAttribute("data-column-frozen", /.+/);
  }
  await frame.locator("table").evaluate((node) => {
    node.style.removeProperty("table-layout");
    node.style.removeProperty("inline-size");
    for (const header of node.tHead.rows[0].cells)
      header.style.removeProperty("inline-size");
  });
  await frame.locator(".aoife-table-scroll").evaluate((node) => {
    node.style.removeProperty("max-width");
    node.scrollLeft = 0;
  });
}
