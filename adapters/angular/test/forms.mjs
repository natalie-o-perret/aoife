import assert from "node:assert/strict";

export async function forms(page) {
  const name = page.getByLabel("Bound name");
  const notes = page.getByLabel("Bound notes");
  const choice = page.getByLabel("Bound choice");
  await name.fill("Ada");
  await notes.fill("Draft");
  await choice.selectOption("two");
  await page
    .getByLabel("Bound model")
    .filter({ hasText: "Ada|Draft|two" })
    .waitFor();
  assert.deepEqual(
    await page
      .locator("#bound-form")
      .evaluate((form) => Object.fromEntries(new FormData(form))),
    { name: "Ada", notes: "Draft", choice: "two" },
  );
  await page.getByRole("button", { name: "Set bound model" }).click();
  assert.equal(await name.inputValue(), "Model");
  assert.equal(await notes.inputValue(), "Updated");
  assert.equal(await choice.inputValue(), "one");
  await page.getByRole("button", { name: "Disable bound name" }).click();
  assert.ok(await name.isDisabled());
  assert.equal(
    await page
      .locator("#bound-form")
      .evaluate((form) => new FormData(form).has("name")),
    false,
  );
}
