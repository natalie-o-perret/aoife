import assert from "node:assert/strict";

export async function dialogChecks(page) {
  const opener = page.getByRole("button", { name: "Open dialog", exact: true });
  const dialog = page.locator("#dialog");
  const isOpen = () =>
    dialog.evaluate((node) => node.open && node.matches(":modal"));
  await opener.click();
  assert.equal(await isOpen(), true);
  await page.getByRole("button", { name: "Close Example dialog" }).click();
  await page.waitForFunction(() => !document.getElementById("dialog").open);
  await page.waitForFunction(() =>
    window.meridianTest.events.includes("close"),
  );
  assert.equal(
    await opener.evaluate((node) => node === document.activeElement),
    true,
  );
  await opener.click();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.getElementById("dialog").open);
  await page.waitForFunction(
    () =>
      window.meridianTest.events.filter((event) => event === "close").length ===
      2,
  );
  assert.equal(
    await opener.evaluate((node) => node === document.activeElement),
    true,
  );
  assert.deepEqual(await page.evaluate(() => window.meridianTest.events), [
    "intent:false",
    "close",
    "cancel",
    "intent:false",
    "close",
  ]);
  await page.getByLabel("Accept close").uncheck();
  await opener.click();
  await page.keyboard.press("Escape");
  assert.equal(await isOpen(), true);
  await page.getByRole("button", { name: "Close Example dialog" }).click();
  assert.equal(await isOpen(), true);
  const previous = await page.evaluate(() => window.meridianTest.events.length);
  await page.getByRole("button", { name: "Native close", exact: true }).click();
  await page.waitForFunction(
    (previous) =>
      window.meridianTest.events.length > previous &&
      window.meridianTest.events.at(-1) === "intent:false",
    previous,
  );
  assert.equal(await isOpen(), true);
  await page.evaluate(() => document.getElementById("dialog").close());
  await page.waitForFunction(() => document.getElementById("dialog").open);
  const removed = await dialog.elementHandle();
  await page.evaluate(() =>
    document.querySelector("body > #app button").click(),
  );
  await page.waitForFunction(() => !window.meridianTest.refs.dialog);
  assert.equal(await removed.evaluate((node) => node.open), false);
  assert.equal(await page.locator("dialog:modal").count(), 0);
  await page.getByRole("button", { name: "Toggle root" }).click();
  await page.getByLabel("Allow Escape").uncheck();
  await opener.click();
  await page.keyboard.press("Escape");
  assert.equal(await isOpen(), true);
  await page.getByRole("button", { name: "Native close", exact: true }).click();
  await page.waitForFunction(() => !document.getElementById("dialog").open);
  assert.equal(
    await opener.evaluate((node) => node === document.activeElement),
    true,
  );
}
