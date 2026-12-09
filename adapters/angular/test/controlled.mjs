import assert from "node:assert/strict";

export async function controlled(page) {
  const open = page.getByRole("button", { name: "Open controlled" });
  const modal = page.getByRole("dialog", {
    name: "Controlled dialog",
    exact: true,
  });
  await open.click();
  await modal.waitFor();
  await page.getByRole("button", { name: "Close Controlled dialog" }).click();
  await page.getByLabel("Close intents").filter({ hasText: "1" }).waitFor();
  assert.equal(await modal.isVisible(), true);
  await page.keyboard.press("Escape");
  await page.getByLabel("Close intents").filter({ hasText: "2" }).waitFor();
  assert.equal(await modal.isVisible(), true);
  await page.getByRole("button", { name: "Native close" }).click();
  await page.getByLabel("Close intents").filter({ hasText: "3" }).waitFor();
  assert.ok(
    await page
      .locator("#controlled-dialog")
      .evaluate((node) => node.open && node.matches(":modal")),
    "ignored native close intents preserve the controlled open state",
  );
  await page.getByRole("button", { name: "Accept dialog" }).click();
  await page.getByRole("button", { name: "Native close" }).click();
  await modal.waitFor({ state: "hidden" });
  await page.getByLabel("Close intents").filter({ hasText: "4" }).waitFor();
  await open.click();
  await modal.waitFor();
  await page.getByRole("button", { name: "Close Controlled dialog" }).click();
  await modal.waitFor({ state: "hidden" });
  assert.equal(
    await open.evaluate((button) => button === document.activeElement),
    true,
  );

  const alpha = page.getByRole("tab", { name: "Alpha" });
  const beta = page.getByRole("tab", { name: "Beta" });
  assert.equal(await alpha.getAttribute("id"), "controlled-tabs-tab-a%20b");
  assert.equal(
    await beta.getAttribute("aria-controls"),
    "controlled-tabs-panel-two%2Fx",
  );
  await beta.click();
  await page.getByLabel("Tab intents").filter({ hasText: "1" }).waitFor();
  assert.equal(await alpha.getAttribute("aria-selected"), "true");
  await page.getByRole("button", { name: "Accept tabs" }).click();
  await beta.click();
  await page.getByRole("tabpanel", { name: "Beta" }).waitFor();
  await page.getByLabel("Panel value").fill("Keep me");
  await alpha.click();
  await page.getByRole("tabpanel", { name: "Alpha" }).waitFor();
  await beta.click();
  assert.equal(await page.getByLabel("Panel value").inputValue(), "Keep me");
  await page.getByRole("button", { name: "Vertical tabs" }).click();
  await page.locator('meridian-tabs[data-orientation="vertical"]').waitFor();
  await beta.focus();
  await beta.press("ArrowUp");
  await page.getByRole("tabpanel", { name: "Alpha" }).waitFor();
  assert.equal(
    await alpha.evaluate((tab) => tab === document.activeElement),
    true,
  );

  await open.click();
  await modal.waitFor();
  await modal.evaluate((element) => {
    window.removedDialog = element;
    [...document.querySelectorAll("button")]
      .find((button) => button.textContent.trim() === "Toggle fixture")
      .click();
  });
  await page.locator("dialog").waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => window.removedDialog.open), false);
  assert.equal(
    await open.evaluate((button) => button === document.activeElement),
    true,
  );
  await page.getByRole("button", { name: "Toggle fixture" }).click();
  await modal.waitFor();
  await page.keyboard.press("Escape");
  await modal.waitFor({ state: "hidden" });
}
