import assert from "node:assert/strict";

export async function nativeChecks(page) {
  const input = page.getByLabel("Native name", { exact: true });
  await input.fill("Ada");
  assert.equal(await page.evaluate(() => window.vueNative.state.name), "Ada");
  assert.equal(await page.evaluate(() => window.vueNative.state.events), 1);
  assert.ok(
    await page.evaluate(
      () =>
        window.vueNative.input.value.$el ===
        document.querySelector('[name="name"]'),
    ),
  );
  await page.getByLabel("Multiple choices").selectOption(["one", "03"]);
  assert.deepEqual(await page.evaluate(() => window.vueNative.state.choices), [
    "one",
    "03",
  ]);
  await page.getByLabel("Native notes").fill("Saved notes");
  assert.deepEqual(
    await page
      .locator("#native-form")
      .evaluate((form) => [...new FormData(form)]),
    [
      ["name", "Ada"],
      ["choices", "one"],
      ["choices", "03"],
      ["notes", "Saved notes"],
    ],
  );
  await page.evaluate(() => (window.vueNative.state.choices = undefined));
  await page.getByLabel("Multiple choices").selectOption(["two"]);
  assert.equal(
    await page.evaluate(() => window.vueNative.state.choiceEvents),
    2,
  );
  assert.deepEqual(await page.evaluate(() => window.vueNative.state.choices), [
    "two",
  ]);
  await input.fill("123");
  assert.equal(
    await input.evaluate((element) => element.validity.patternMismatch),
    true,
  );
  await input.fill("");
  assert.equal(
    await input.evaluate((element) => element.validity.valueMissing),
    true,
  );
  await page.evaluate(() => (window.vueNative.state.disabled = true));
  assert.equal(await input.isDisabled(), true);
  assert.ok(
    !(await page
      .locator("#native-form")
      .evaluate((form) => new FormData(form).has("name"))),
  );
  assert.equal(
    await page
      .getByRole("button", { name: "Not a submit", exact: true })
      .getAttribute("type"),
    "button",
  );
  assert.ok(
    await page
      .getByRole("button", { name: "Disabled button", exact: true })
      .isDisabled(),
  );
}
