import assert from "node:assert/strict";

export async function dialogChecks(page) {
  const dialog = page.locator("#controlled-dialog");
  const opener = page.getByRole("button", {
    name: "Fixture opener",
    exact: true,
  });
  await opener.click();
  await page.getByLabel("Dialog draft").fill("Retain this draft");
  await page.keyboard.press("Escape");
  assert.ok(await dialog.evaluate((element) => element.open));
  assert.equal(await page.evaluate(() => window.vueControlled.closeIntents), 1);
  await page
    .getByRole("button", { name: "Close Controlled dialog", exact: true })
    .click();
  assert.ok(await dialog.evaluate((element) => element.open));
  assert.equal(await page.evaluate(() => window.vueControlled.closeIntents), 2);
  await page.getByRole("button", { name: "Native close", exact: true }).click();
  await page.waitForFunction(
    () =>
      window.vueControlled.closeIntents === 3 &&
      document.querySelector("dialog").open,
  );
  await page.evaluate(() => (window.vueControlled.accept = true));
  await page.keyboard.press("Escape");
  assert.equal(await dialog.evaluate((element) => element.open), false);
  assert.ok(
    await opener.evaluate((element) => element === document.activeElement),
  );
  await opener.click();
  assert.equal(
    await page.getByLabel("Dialog draft").inputValue(),
    "Retain this draft",
  );
  await page.evaluate(() => (window.vueAppearance.show = false));
  assert.equal(await page.locator(":modal").count(), 0);
  await page.evaluate(() => (window.vueAppearance.show = true));
}
