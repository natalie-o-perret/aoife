import assert from "node:assert/strict";
import { expect } from "playwright/test";
import { frozenColumns } from "./frozen-columns.mjs";
import { columnDrag } from "./column-drag.mjs";

export async function treeTableControls(frame, properties) {
  const check = (name) => frame.getByRole("checkbox", { name, exact: true });
  const all = check("Select all files");
  const parent = check("Select Button");
  await check("Select Button.gleam").check();
  await expect(parent).toHaveJSProperty("indeterminate", true);
  await expect(parent).toHaveAttribute("aria-checked", "mixed");
  await parent.check();
  await expect(check("Select button_test.gleam")).toBeChecked();
  await expect(parent).toHaveJSProperty("indeterminate", false);
  const folder = frame.locator('[data-tree-table-toggle="design"]');
  await folder.click();
  await all.check();
  await folder.click();
  await expect(check("Select Button.gleam")).toBeChecked();
  await all.uncheck();
  await expect(parent).not.toBeChecked();
  await properties.getByLabel("Disable Engineering", { exact: true }).check();
  await expect(check("Select Engineering")).toBeDisabled();
  await expect(check("Select schema.sql")).toBeDisabled();
  await all.check();
  await expect(check("Select schema.sql")).not.toBeChecked();
  await properties.getByLabel("Disable Engineering", { exact: true }).uncheck();
  await expect(all).toHaveJSProperty("indeterminate", true);
  await all.check();
  await all.uncheck();
  await properties
    .getByLabel("Selection checkboxes", { exact: true })
    .uncheck();
  await expect(frame.getByRole("checkbox")).toHaveCount(0);
  await properties.getByLabel("Selection checkboxes", { exact: true }).check();

  const roots = () =>
    frame
      .locator('tbody tr[data-tree-depth="0"] th')
      .evaluateAll((nodes) =>
        nodes.map(
          (node) => node.querySelector(".aoife-tree-table-label").textContent,
        ),
      );
  const original = await roots();
  const sort = frame.getByRole("button", { name: "Name", exact: true });
  await sort.click();
  await expect(frame.locator('[data-tree-column="name"]')).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
  assert.deepEqual(await roots(), [...original].sort());
  await sort.click();
  await expect(frame.locator('[data-tree-column="name"]')).toHaveAttribute(
    "aria-sort",
    "descending",
  );
  assert.deepEqual(await roots(), [...original].sort().reverse());
  await sort.click();
  await expect(frame.locator('[data-tree-column="name"]')).not.toHaveAttribute(
    "aria-sort",
    /.+/,
  );
  assert.deepEqual(await roots(), original);

  await expect(
    frame.getByRole("button", { name: /Move .* column/ }),
  ).toHaveCount(0);
  const name = frame.locator('thead [data-column-id="name"]');
  const kind = frame.locator('thead [data-column-id="kind"]');
  await expect(
    name.getByRole("button", { name: "Name", exact: true }),
  ).toHaveAttribute("aria-keyshortcuts", /Alt/);
  await columnDrag(frame, name, kind);
  const order = () =>
    frame
      .locator("thead [data-tree-column]")
      .evaluateAll((nodes) => nodes.map((node) => node.dataset.treeColumn));
  await expect.poll(order).toEqual(["kind", "name", "id"]);
  await expect(name).not.toHaveAttribute("aria-sort", /.+/);
  await expect(
    frame.locator('[data-tree-row="root-html"] > :nth-child(2)'),
  ).toHaveText("html5");
  await expect(
    frame.locator('[data-tree-row="root-html"] > :nth-child(3)'),
  ).toContainText("index.html");
  const button = name.getByRole("button", { name: "Name", exact: true });
  await button.focus();
  const rtl = await name.evaluate(
    (node) => getComputedStyle(node).direction === "rtl",
  );
  await button.press(rtl ? "Alt+Shift+ArrowRight" : "Alt+Shift+ArrowLeft");
  await expect.poll(order).toEqual(["name", "kind", "id"]);
  await expect(button).toBeFocused();
  await frozenColumns(frame, properties, "id");
}
