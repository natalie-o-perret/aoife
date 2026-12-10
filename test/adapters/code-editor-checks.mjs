import assert from "node:assert/strict";
import { expect } from "playwright/test";
import { editorBenchmark } from "./code-editor-benchmark.mjs";

export async function checkEditor(page, framework, label) {
  await page.evaluate((framework) => startEditor(framework), framework);
  await expect(page.locator('[data-editor-state="ready"]')).toBeVisible();
  const input = page.getByRole("textbox", {
    name: "Project code",
    exact: true,
  });
  // Playwright's Linux WebKit advertises Safari on macOS, as Monaco's keymap sees it.
  const mac = await page.evaluate(() => /Macintosh/.test(navigator.userAgent));
  await input.focus();
  await page.keyboard.press(mac ? "Meta+a" : "Control+a");
  await page.keyboard.insertText("const updated = 2;");
  await expect
    .poll(() => page.evaluate(() => readCode()))
    .toBe("const updated = 2;");
  const changes = await page.evaluate(() => changes);
  const rendered = await page.evaluate(() => {
    setCode("const external = 3;");
    return document
      .querySelector(".view-lines")
      .textContent.replaceAll("\u00a0", " ");
  });
  if (framework === "vanilla")
    assert.equal(
      rendered,
      "const external = 3;",
      "controlled text renders in its update frame",
    );
  await expect(page.locator(".view-lines")).toContainText(
    "const external = 3;",
  );
  assert.equal(
    await page.evaluate(() => changes),
    changes,
    "external updates do not echo",
  );
  await page.evaluate(() => setReadOnly(true));
  await expect(input).toHaveAttribute("aria-readonly", "true");
  await input.focus();
  await page.keyboard.insertText("blocked");
  assert.equal(await page.evaluate(() => readCode()), "const external = 3;");
  await page.evaluate(() => setReadOnly(false));
  await expect(input).toHaveAttribute("aria-readonly", "false");
  await input.press("Escape");
  if (framework === "angular") {
    await page.evaluate(() => setDisabled(true));
    await expect(input).toHaveAttribute("aria-readonly", "true");
    await page.evaluate(() => setDisabled(false));
    await expect(input).toHaveAttribute("aria-readonly", "false");
  }
  await input.focus();
  await page.keyboard.press(mac ? "Control+Shift+m" : "Control+m");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "After editor" }),
  ).toBeFocused();
  if (framework === "angular")
    assert.equal(await page.evaluate(() => isTouched()), true);
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
    label,
  );
  await editorBenchmark(page, label);
  await page.screenshot({ path: `test-results/code-editor-${label}.png` });
  await page.evaluate(() => stopEditor());
  await expect(page.locator("#host")).toBeEmpty();
  await page.evaluate((framework) => startEditor(framework), framework);
  await expect(page.locator('[data-editor-state="ready"]')).toBeVisible();
  assert.equal(await page.locator(".monaco-editor").count(), 1);
}
