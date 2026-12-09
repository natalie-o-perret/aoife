import assert from "node:assert/strict";

export async function reagentControls(page) {
  const text = page.getByLabel("Text", { exact: true });
  await text.waitFor();
  await text.focus();
  await text.press("Home");
  await text.press("ArrowRight");
  await text.pressSequentially("XYZ");
  assert.equal(await text.inputValue(), "aXYZbcd");
  assert.equal(await text.evaluate((node) => node.selectionStart), 4);
  await page.getByLabel("Notes", { exact: true }).fill("Edited");
  await page.getByLabel("Choice", { exact: true }).selectOption("b");
  await page.getByLabel("Checked", { exact: true }).check();
  await page.waitForFunction(
    () =>
      document.getElementById("model").textContent === "aXYZbcd|Edited|b|true",
  );
  assert.deepEqual(
    await page.evaluate(() =>
      Object.fromEntries(
        Object.entries(window.controlRefs).map(([name, node]) => [
          name,
          node?.tagName,
        ]),
      ),
    ),
    { input: "INPUT", textarea: "TEXTAREA", select: "SELECT" },
  );
}
