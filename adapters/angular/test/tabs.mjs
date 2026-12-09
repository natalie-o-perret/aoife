import assert from "node:assert/strict";

export async function tabs(page, { direction }) {
  const first = page.getByRole("tab", { name: "First", exact: true });
  const second = page.getByRole("tab", { name: "Second", exact: true });
  await first.click();
  await page.getByRole("tabpanel", { name: "First", exact: true }).waitFor();
  assert.equal(
    await page.getByRole("tablist").getAttribute("aria-label"),
    "Example tabs",
  );
  assert.equal(await first.getAttribute("aria-selected"), "true");
  assert.equal(await first.getAttribute("tabindex"), "0");
  assert.equal(await second.getAttribute("tabindex"), "-1");
  assert.equal(
    await page.getByRole("tab", { name: "Disabled" }).isDisabled(),
    true,
  );
  await first.focus();
  await first.press(direction === "rtl" ? "ArrowLeft" : "ArrowRight");
  await page.getByRole("tabpanel", { name: "Second", exact: true }).waitFor();
  assert.equal(
    await second.evaluate((tab) => tab === document.activeElement),
    true,
  );
  assert.equal(await second.getAttribute("aria-selected"), "true");
  await second.press("Home");
  await page.getByRole("tabpanel", { name: "First", exact: true }).waitFor();
  await first.press("End");
  await page.getByRole("tabpanel", { name: "Second", exact: true }).waitFor();
  await second.press(direction === "rtl" ? "ArrowLeft" : "ArrowRight");
  await page.getByRole("tabpanel", { name: "First", exact: true }).waitFor();
  assert.equal(await page.locator('[role="tabpanel"]').count(), 3);
  assert.equal(await page.locator('[role="tabpanel"][hidden]').count(), 2);
  assert.deepEqual(
    await page.locator('[role="tab"]').evaluateAll((buttons) =>
      buttons.map((button) => {
        const panel = document.getElementById(
          button.getAttribute("aria-controls"),
        );
        return panel?.getAttribute("aria-labelledby") === button.id;
      }),
    ),
    [true, true, true],
  );
}
