import assert from "node:assert/strict";

export async function dialogInteractions(page, mobile = false) {
  const opener = page.getByRole("button", { name: "Open dialog", exact: true });
  const dialog = page.getByRole("dialog", { name: "Example dialog" });
  const activate = (control) => (mobile ? control.tap() : control.click());
  await activate(opener);
  await dialog.getByRole("button", { name: "Confirm", exact: true }).waitFor();
  await activate(dialog.getByRole("button", { name: "Close Example dialog" }));
  await page.waitForFunction(() => !document.querySelector("dialog").open);
  assert.equal(
    await opener.evaluate((node) => node === document.activeElement),
    true,
  );
  await activate(opener);
  await dialog.waitFor();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog").open);
  assert.equal(
    await opener.evaluate((node) => node === document.activeElement),
    true,
  );
  await activate(opener);
  await dialog.waitFor();
  const removed = await dialog.elementHandle();
  // The modal makes outside controls inert. Programmatically remove it to check cleanup.
  await page
    .getByLabel("Show widgets", { exact: true })
    .evaluate((node) => node.click());
  const list = page.getByRole("tablist", { name: "Example tabs" });
  await list.waitFor({ state: "detached" });
  assert.equal(await page.locator("dialog").count(), 0);
  assert.equal(await removed.evaluate((node) => node.open), false);
  await page.getByLabel("Show widgets", { exact: true }).check();
  await list.waitFor();
  assert.equal(
    await list
      .getByRole("tab", { name: "First", exact: true })
      .getAttribute("aria-selected"),
    "true",
  );
}
