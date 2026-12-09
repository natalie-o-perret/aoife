import assert from "node:assert/strict";

export async function widgets(page, direction, touch) {
  const activate = (control) => (touch ? control.tap() : control.click());
  const first = page.getByRole("tab", { name: "First", exact: true });
  const second = page.getByRole("tab", { name: "Second", exact: true });
  const disabled = page.getByRole("tab", { name: "Disabled", exact: true });
  assert.ok(await disabled.isDisabled());
  assert.equal(await first.getAttribute("aria-selected"), "true");
  await first.focus();
  await first.press("Control+End");
  assert.equal(
    await first.getAttribute("aria-selected"),
    "true",
    "modified keys remain native browser shortcuts",
  );
  await first.press(direction === "rtl" ? "ArrowLeft" : "ArrowRight");
  await page.waitForFunction(
    () =>
      document
        .querySelector('[role="tab"][aria-selected="true"]')
        .textContent.trim() === "Second",
  );
  assert.ok(await second.evaluate((node) => node === document.activeElement));
  await page.getByRole("tabpanel", { name: "Second", exact: true }).waitFor();
  await second.press("Home");
  await page.getByRole("tabpanel", { name: "First", exact: true }).waitFor();
  await first.press("End");
  await page.getByRole("tabpanel", { name: "Second", exact: true }).waitFor();
  assert.equal(await page.locator('[role="tabpanel"]').count(), 3);
  for (const tab of await page.getByRole("tab").all()) {
    const panel = await tab.getAttribute("aria-controls");
    assert.ok(
      await page.evaluate(
        (id) =>
          document.getElementById(id)?.getAttribute("role") === "tabpanel",
        panel,
      ),
    );
  }
  const opener = page.getByRole("button", { name: "Open dialog", exact: true });
  const dialog = page.getByRole("dialog", {
    name: "Example dialog",
    exact: true,
  });
  await opener.focus();
  await opener.press("Enter");
  await dialog.waitFor();
  const bounds = await dialog.boundingBox();
  const viewport = page.viewportSize();
  assert.ok(
    bounds.x >= 0 &&
      bounds.y >= 0 &&
      bounds.x + bounds.width <= viewport.width &&
      bounds.y + bounds.height <= viewport.height,
    "the complete dialog fits the viewport without the legacy enhancer",
  );
  assert.ok(
    await dialog.evaluate(
      (node) => node.matches(":modal") && node.contains(document.activeElement),
    ),
  );
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.ok(await opener.evaluate((node) => node === document.activeElement));
  await activate(opener);
  await dialog.waitFor();
  await page
    .getByRole("button", { name: "Close Example dialog", exact: true })
    .click();
  await dialog.waitFor({ state: "hidden" });
  await activate(opener);
  await dialog.waitFor();
  await page.getByRole("button", { name: "Confirm", exact: true }).click();
  await dialog.waitFor({ state: "hidden" });
  const show = page.getByRole("checkbox", {
    name: "Show widgets",
    exact: true,
  });
  await show.uncheck();
  await first.waitFor({ state: "detached" });
  await show.check();
  await first.waitFor();
  await activate(opener);
  await dialog.waitFor();
  await show.evaluate((node) => node.click());
  await dialog.waitFor({ state: "detached" });
  await show.check();
  await activate(opener);
  await dialog.waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
}
