import assert from "node:assert/strict";

export async function controls(page) {
  const root = page.locator("[meridianRoot]");
  assert.equal(await root.getAttribute("data-theme"), "light");
  assert.equal(await root.getAttribute("data-style"), "rounded");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await page.waitForFunction(() =>
    document.querySelector(".meridian-ui").matches('[data-theme="dark"]'),
  );
  const name = page.getByRole("textbox", { name: "Name", exact: true });
  assert.equal(
    await name.evaluate((input) => input.validity.valueMissing),
    true,
  );
  await name.fill("Ada");
  await page.getByRole("combobox", { name: "Choice" }).selectOption("second");
  await page.getByRole("textbox", { name: "Notes" }).fill("Native text");
  assert.deepEqual(
    await page
      .locator("form")
      .evaluate((form) => Object.fromEntries(new FormData(form))),
    { name: "Ada", choice: "second", notes: "Native text" },
  );
  const count = Number(await page.getByLabel("Count").textContent()) + 1;
  await page.getByRole("button", { name: "Increment" }).click();
  await page.waitForFunction(
    (value) => Number(document.querySelector("output").value) === value,
    count,
  );
  assert.equal(await page.getByLabel("Count").textContent(), String(count));
  assert.equal(await name.evaluate((input) => input.checkValidity()), true);
  assert.equal(await name.getAttribute("class"), "input");
  assert.equal(
    await page.locator("textarea").getAttribute("class"),
    "input meridian-textarea",
  );
  assert.ok(await page.locator(".meridian-card.panel").count());
  assert.ok(await page.locator(".meridian-message-info[role=status]").count());
  assert.ok(await page.locator(".badge-success").count());
  assert.equal(await page.locator(".meridian-picker").count(), 0);
  assert.equal(await page.locator('button:not([type="button"])').count(), 0);
}
