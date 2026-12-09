import assert from "node:assert/strict";

export async function tabChecks(page) {
  const first = page.getByRole("tab", { name: "First", exact: true });
  const second = page.getByRole("tab", { name: "Second", exact: true });
  await first.focus();
  await first.press("End");
  assert.equal(await first.getAttribute("aria-selected"), "true");
  assert.equal(await page.evaluate(() => window.vueControlled.tabIntents), 1);
  await page.evaluate(() => (window.vueControlled.accept = true));
  await page.getByLabel("Panel draft").fill("Keep this panel");
  await first.focus();
  await first.press("ArrowRight");
  assert.equal(await second.getAttribute("aria-selected"), "true");
  assert.ok(
    await second.evaluate((element) => element === document.activeElement),
  );
  assert.equal(
    await page.getByRole("tab", { name: "Disabled", exact: true }).isDisabled(),
    true,
  );
  assert.equal(await page.locator('[role="tabpanel"]').count(), 3);
  await second.press("Home");
  assert.equal(
    await page.getByLabel("Panel draft").inputValue(),
    "Keep this panel",
  );
  await page.evaluate(() => (window.vueControlled.dir = "rtl"));
  await first.press("ArrowLeft");
  assert.equal(await second.getAttribute("aria-selected"), "true");
  await second.press("ArrowRight");
  assert.equal(await first.getAttribute("aria-selected"), "true");
  await page.evaluate(() => (window.vueControlled.orientation = "vertical"));
  await first.press("ArrowDown");
  assert.equal(await second.getAttribute("aria-selected"), "true");
  assert.equal(
    await page.getByRole("tablist").getAttribute("aria-orientation"),
    "vertical",
  );
  await second.press("ArrowUp");
  assert.equal(await first.getAttribute("aria-selected"), "true");
}
