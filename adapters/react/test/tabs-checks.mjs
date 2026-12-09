import assert from "node:assert/strict";

export async function tabsChecks(page) {
  const list = page.getByRole("tablist", { name: "Example tabs" });
  const first = list.getByRole("tab", { name: "First", exact: true });
  const second = list.getByRole("tab", { name: "Second", exact: true });
  const selected = (tab) => tab.getAttribute("aria-selected");
  assert.equal(await selected(first), "true");
  assert.equal(
    await list.getByRole("tab", { name: "Disabled" }).isDisabled(),
    true,
  );
  await page.getByLabel("Retained panel input").first().fill("Keep me");
  await first.focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await selected(second), "true");
  assert.equal(
    await second.evaluate((node) => node === document.activeElement),
    true,
  );
  await page.keyboard.press("Home");
  assert.equal(await selected(first), "true");
  assert.equal(
    await page.getByLabel("Retained panel input").first().inputValue(),
    "Keep me",
  );
  await page.keyboard.press("End");
  assert.equal(await selected(second), "true");
  await page.keyboard.press("ArrowRight");
  assert.equal(await selected(first), "true");
  await page.locator("#tabs").evaluate((node) => (node.dir = "rtl"));
  await page.keyboard.press("ArrowLeft");
  assert.equal(await selected(second), "true");
  const vertical = page.getByRole("tablist", { name: "Vertical tabs" });
  await vertical.getByRole("tab", { name: "First", exact: true }).click();
  await page.keyboard.press("ArrowDown");
  assert.equal(
    await selected(vertical.getByRole("tab", { name: "Second" })),
    "true",
  );
  await page.getByLabel("Accept tab").uncheck();
  await first.click();
  assert.equal(await selected(second), "true");
  assert.ok(
    (await page.evaluate(() => window.meridianTest.events)).includes("keydown"),
  );
  assert.deepEqual(
    await page.locator("#tabs [role=tab]").evaluateAll((nodes) =>
      nodes.map((node) => ({
        controls: document
          .getElementById(node.getAttribute("aria-controls"))
          ?.getAttribute("aria-labelledby"),
        id: node.id,
      })),
    ),
    [
      { controls: "tabs-tab-a%20b", id: "tabs-tab-a%20b" },
      { controls: "tabs-tab-disabled", id: "tabs-tab-disabled" },
      { controls: "tabs-tab-second", id: "tabs-tab-second" },
    ],
  );
}
