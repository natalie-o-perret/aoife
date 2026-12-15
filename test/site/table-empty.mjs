import { expect } from "playwright/test";

export async function tableEmptyStates(page, open) {
  for (const [id, label, emptyLabel] of [
    ["table", "Table", "Empty results"],
    ["treetable", "TreeTable", "Empty tree"],
  ]) {
    const frame = await open(id);
    const form = page.getByRole("form", {
      name: `${label} preview properties`,
      exact: true,
    });
    const empty = form.getByLabel(emptyLabel, { exact: true });
    const message = frame.locator('[data-aoife-table-empty="true"]');
    await expect(message).toHaveCount(0);
    await empty.check();
    await expect(message).toHaveText("No data");
    await expect(frame.locator("tbody tr")).toHaveCount(0);
    const custom = form.getByLabel("Empty message", { exact: true });
    await custom.fill("<em>Nothing to show</em>");
    await custom.press("Tab");
    await expect(message).toHaveText("<em>Nothing to show</em>");
    await expect(message.locator("em")).toHaveCount(0);
    await empty.uncheck();
    await expect(message).toHaveCount(0);
    if (id !== "table") continue;
    const query = form.getByLabel("Filter", { exact: true });
    await query.fill("not-a-project");
    await query.press("Tab");
    await expect(message).toHaveText("<em>Nothing to show</em>");
    await query.fill("");
    await query.press("Tab");
    await expect(message).toHaveCount(0);
    await form
      .getByRole("combobox", { name: "Data source", exact: true })
      .selectOption("server");
    await expect(frame.locator('[aria-busy="false"]')).toBeVisible();
    await empty.check();
    await expect(frame.locator('[aria-busy="true"]')).toBeVisible();
    await expect(message).toHaveCount(0);
    await expect(message).toHaveText("<em>Nothing to show</em>");
    await form.getByLabel("Simulate server failure", { exact: true }).check();
    await expect(frame.getByRole("alert")).toBeVisible();
    await expect(message).toHaveCount(0);
  }
}
