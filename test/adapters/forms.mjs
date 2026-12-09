import assert from "node:assert/strict";

export async function forms(page, touch) {
  const increment = page.getByRole("button", {
    name: "Increment",
    exact: true,
  });
  const count = page.locator('output[aria-label="Count"]');
  assert.equal(await count.textContent(), "0");
  await (touch ? increment.tap() : increment.click());
  await page.waitForFunction(
    () => document.querySelector('output[aria-label="Count"]').value === "1",
  );
  const name = page.getByRole("textbox", { name: "Name", exact: true });
  const notes = page.getByRole("textbox", { name: "Notes", exact: true });
  const choice = page.getByRole("combobox", { name: "Choice", exact: true });
  await name.fill("Ada λ");
  await notes.fill("Native\ntext editing");
  const selected = await choice.locator("option").nth(1).getAttribute("value");
  await choice.selectOption(selected);
  await (touch ? increment.tap() : increment.click());
  await page.waitForFunction(
    () => document.querySelector('output[aria-label="Count"]').value === "2",
  );
  assert.equal(await name.inputValue(), "Ada λ");
  assert.equal(await notes.inputValue(), "Native\ntext editing");
  assert.equal(await choice.inputValue(), selected);
  assert.deepEqual(
    await name.evaluate((node) => Object.fromEntries(new FormData(node.form))),
    { name: "Ada λ", choice: selected, notes: "Native\ntext editing" },
  );
  assert.equal(await choice.evaluate((node) => node.tagName), "SELECT");
  const validation = await name.evaluate((node) => {
    node.required = true;
    node.value = "";
    const invalid = !node.checkValidity();
    node.value = "Ada λ";
    return invalid && node.checkValidity();
  });
  assert.ok(validation, "native constraint validation remains available");
}
