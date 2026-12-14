import { expect } from "playwright/test";
import { frozenColumns } from "./frozen-columns.mjs";
import { columnDrag } from "./column-drag.mjs";

export async function columnOrder(page, open) {
  const frame = await open("table");
  const form = page.getByRole("form", {
    name: "Table preview properties",
    exact: true,
  });
  const name = frame.locator('thead [data-column-id="name"]');
  const notes = frame.locator('thead [data-column-id="notes"]');
  await expect(
    name.getByRole("button", { name: "Project", exact: true }),
  ).toHaveAttribute("aria-keyshortcuts", /Alt/);
  const editor = frame.getByRole("textbox", {
    name: "Notes for Atlas",
    exact: true,
  });
  await editor.fill("Keep this edit");
  await editor.evaluate((node) => {
    window.columnEditor = node;
  });
  const selected = frame.getByRole("checkbox", {
    name: "Select Atlas",
    exact: true,
  });
  await selected.check();
  const all = frame.getByRole("checkbox", {
    name: "Select all Projects on this page",
    exact: true,
  });
  await expect(all).toHaveJSProperty("indeterminate", true);
  await all.check();
  await expect(
    frame.locator('tbody input[type="checkbox"]:checked'),
  ).toHaveCount(3);
  await all.uncheck();
  await expect(
    frame.locator('tbody input[type="checkbox"]:checked'),
  ).toHaveCount(0);
  await selected.check();
  const order = () =>
    frame
      .locator("thead [data-column-id]")
      .evaluateAll((nodes) => nodes.map((node) => node.dataset.columnId));
  await columnDrag(frame, name, notes);
  await expect.poll(order).toEqual(["notes", "name"]);
  await expect(name).not.toHaveAttribute("aria-sort", /.+/);
  await expect(editor).toHaveValue("Keep this edit");
  await expect(selected).toBeChecked();
  await expect
    .poll(() => editor.evaluate((node) => node === window.columnEditor))
    .toBe(true);
  const sort = name.getByRole("button", { name: "Project", exact: true });
  await sort.focus();
  const rtl = await name.evaluate(
    (node) => getComputedStyle(node).direction === "rtl",
  );
  await sort.press(rtl ? "Alt+Shift+ArrowRight" : "Alt+Shift+ArrowLeft");
  await expect.poll(order).toEqual(["name", "notes"]);
  await expect(sort).toBeFocused();
  await sort.click();
  await expect(name).toHaveAttribute("aria-sort", "ascending");
  await sort.click();
  await expect(name).toHaveAttribute("aria-sort", "descending");
  await sort.click();
  await expect(name).not.toHaveAttribute("aria-sort", /.+/);
  await form.getByLabel("Reorder columns", { exact: true }).uncheck();
  await expect(sort).not.toHaveAttribute("aria-keyshortcuts", /.+/);
  await columnDrag(frame, name, notes);
  await expect.poll(order).toEqual(["name", "notes"]);
  await form.getByLabel("Reorder columns", { exact: true }).check();
  await form
    .getByRole("combobox", { name: "Data source", exact: true })
    .selectOption("server");
  await expect(frame.locator('[aria-busy="false"]')).toBeVisible();
  const request = await frame.locator("#server-request").textContent();
  await columnDrag(frame, name, notes);
  await expect.poll(order).toEqual(["notes", "name"]);
  await expect(frame.locator("#server-request")).toHaveText(request);
  await frozenColumns(frame, form, "notes");
}
