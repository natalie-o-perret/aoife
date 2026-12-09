import assert from "node:assert/strict";
import { dialogInteractions } from "./dialog-interactions.mjs";

export async function interactions(page, mobile = false) {
  const root = page.locator(".meridian-ui");
  assert.equal(await root.getAttribute("data-theme"), "light");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await page.waitForFunction(
    () => document.querySelector(".meridian-ui").dataset.theme === "dark",
  );
  await page.getByLabel("Name", { exact: true }).fill("Ada");
  await page.getByLabel("Choice", { exact: true }).selectOption("second");
  await page.getByLabel("Notes", { exact: true }).fill("Note");
  assert.deepEqual(
    await page
      .getByRole("form", { name: "Example form" })
      .evaluate((form) => Object.fromEntries(new FormData(form))),
    { name: "Ada", choice: "second", notes: "Note" },
  );
  await page.getByRole("button", { name: "Increment", exact: true }).click();
  await page.waitForFunction(
    () =>
      document.querySelector('output[aria-label="Count"]').textContent === "1",
  );
  assert.equal(await page.locator(".badge-success").textContent(), "Ready");
  if (mobile) {
    await page.getByRole("button", { name: "Increment", exact: true }).tap();
    await page.waitForFunction(
      () =>
        document.querySelector('output[aria-label="Count"]').textContent ===
        "2",
    );
  }
  assert.equal(
    await page.locator(".meridian-message").getAttribute("role"),
    "status",
  );
  const list = page.getByRole("tablist", { name: "Example tabs" });
  assert.equal(
    await list.getByRole("tab", { name: "Disabled" }).isDisabled(),
    true,
  );
  await list.getByRole("tab", { name: "First", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(
    () =>
      document.querySelector("[role=tab][aria-selected=true]").textContent ===
      "Second",
  );
  await page.keyboard.press("Home");
  await page.waitForFunction(
    () =>
      document.querySelector("[role=tab][aria-selected=true]").textContent ===
      "First",
  );
  await root.evaluate((node) => (node.dir = "rtl"));
  await page.keyboard.press("ArrowLeft");
  await page.waitForFunction(
    () =>
      document.querySelector("[role=tab][aria-selected=true]").textContent ===
      "Second",
  );
  await root.evaluate((node) => (node.dir = "ltr"));
  assert.equal(await page.locator('[role="tabpanel"]').count(), 3);
  await dialogInteractions(page, mobile);
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
    true,
  );
}
