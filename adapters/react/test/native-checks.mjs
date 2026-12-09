import assert from "node:assert/strict";

export async function nativeChecks(page) {
  const name = page.getByLabel("Name", { exact: true });
  assert.equal(await name.evaluate((node) => node.checkValidity()), false);
  await name.fill("Ada");
  assert.equal(await page.getByLabel("Name value").textContent(), "Ada");
  await page.getByLabel("Notes", { exact: true }).fill("Edited");
  await page.getByLabel("Choice", { exact: true }).selectOption("b");
  assert.deepEqual(
    await page
      .locator("#form")
      .evaluate((form) => Object.fromEntries(new FormData(form))),
    { name: "Ada", notes: "Edited", choice: "b" },
  );
  await page
    .getByRole("button", { name: "Default button", exact: true })
    .click();
  assert.deepEqual(await page.evaluate(() => window.meridianTest.events), [
    "click",
  ]);
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  assert.deepEqual(await page.evaluate(() => window.meridianTest.events), [
    "click",
    "submit",
  ]);
  assert.equal(
    await page.getByRole("button", { name: "Disabled button" }).isDisabled(),
    true,
  );
  assert.deepEqual(
    await page.evaluate(() => {
      const refs = window.meridianTest.refs;
      return Object.fromEntries(
        Object.entries(refs).map(([name, node]) => [name, node?.tagName]),
      );
    }),
    {
      root: "DIV",
      card: "SECTION",
      input: "INPUT",
      textarea: "TEXTAREA",
      select: "SELECT",
      button: "BUTTON",
      badge: "SPAN",
      message: "DIV",
      dialog: "DIALOG",
      tabs: "DIV",
    },
  );
  assert.match(
    await page.getByRole("alert").getAttribute("class"),
    /meridian-message-info/,
  );
  assert.equal(
    await page
      .locator(".meridian-card")
      .evaluate((node) => getComputedStyle(node).display),
    "block",
  );
}
