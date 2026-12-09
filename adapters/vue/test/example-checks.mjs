import assert from "node:assert/strict";

export async function exampleChecks(page) {
  const root = page.locator(".meridian-ui");
  assert.equal(await root.getAttribute("data-theme"), "light");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  assert.equal(await root.getAttribute("data-theme"), "dark");
  await page.getByLabel("Name", { exact: true }).fill("Meridian");
  await page.getByLabel("Choice", { exact: true }).selectOption("two");
  await page.getByLabel("Notes", { exact: true }).fill("Draft notes");
  assert.equal(await page.getByLabel("Name value").textContent(), "Meridian");
  assert.equal(await page.getByLabel("Choice value").textContent(), "two");
  assert.equal(
    await page.getByLabel("Notes value").textContent(),
    "Draft notes",
  );
  await page.getByRole("button", { name: "Increment" }).click();
  assert.equal(
    await page.getByLabel("Count", { exact: true }).textContent(),
    "1",
  );
  assert.equal(await page.locator(".badge-success").textContent(), "Vue 3");
  assert.equal(
    await page.locator(".meridian-message-info").getAttribute("role"),
    "status",
  );
  const first = page.getByRole("tab", { name: "First", exact: true });
  await first.focus();
  await first.press("ArrowRight");
  assert.equal(
    await page
      .getByRole("tab", { name: "Second", exact: true })
      .getAttribute("aria-selected"),
    "true",
  );
  assert.equal(await page.locator('[role="tabpanel"]').count(), 3);
  const opener = page.getByRole("button", { name: "Open dialog", exact: true });
  await opener.click();
  assert.ok(
    await page.getByRole("dialog", { name: "Example dialog" }).isVisible(),
  );
  assert.ok(
    await page
      .getByRole("button", { name: "Confirm", exact: true })
      .isVisible(),
  );
  await page
    .getByRole("button", { name: "Close Example dialog", exact: true })
    .click();
  assert.ok(
    await opener.evaluate((element) => element === document.activeElement),
  );
  assert.equal(await page.locator("dialog").count(), 1);
  await opener.click();
  await page.keyboard.press("Escape");
  assert.ok(
    await opener.evaluate((element) => element === document.activeElement),
  );
  await page.getByLabel("Show widgets", { exact: true }).uncheck();
  assert.equal(await page.locator("dialog").count(), 0);
  await page.getByLabel("Show widgets", { exact: true }).check();
  assert.equal(
    await page.getByLabel("Count", { exact: true }).textContent(),
    "0",
  );
  assert.ok(
    await root.evaluate(
      (element) => element.scrollWidth <= element.clientWidth,
    ),
  );
}
