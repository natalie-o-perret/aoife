import assert from "node:assert/strict";
import { accessibility } from "./accessibility.mjs";

export async function dialog(page) {
  const opener = page.getByRole("button", { name: "Open dialog", exact: true });
  const modal = page.getByRole("dialog", {
    name: "Example dialog",
    exact: true,
  });
  await opener.click();
  await modal.waitFor();
  assert.equal(
    await modal.evaluate((element) => element.matches(":modal")),
    true,
  );
  assert.equal(
    await modal.getAttribute("aria-labelledby"),
    "example-dialog-title",
  );
  await modal.getByRole("button", { name: "Confirm", exact: true }).waitFor();
  await accessibility(page);
  await page.getByRole("button", { name: "Close Example dialog" }).click();
  await modal.waitFor({ state: "hidden" });
  assert.equal(
    await opener.evaluate((button) => button === document.activeElement),
    true,
  );
  await opener.click();
  await modal.waitFor();
  await page.keyboard.press("Escape");
  await modal.waitFor({ state: "hidden" });
  assert.equal(
    await opener.evaluate((button) => button === document.activeElement),
    true,
  );
  await opener.click();
  await modal.waitFor();
  await modal.getByRole("button", { name: "Confirm", exact: true }).click();
  await modal.waitFor({ state: "hidden" });

  await opener.click();
  await modal.waitFor();
  await page.locator("dialog").evaluate((element) => {
    window.removedDialog = element;
    document.querySelector('input[type="checkbox"]').click();
  });
  await page.locator("dialog").waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => window.removedDialog.open), false);
  await page.getByRole("checkbox", { name: "Show widgets" }).check();
  await page.getByRole("tab", { name: "First", exact: true }).waitFor();
  assert.equal(await page.getByLabel("Count").textContent(), "0");
  await opener.click();
  await modal.waitFor();
  await page.keyboard.press("Escape");
  await modal.waitFor({ state: "hidden" });
}
