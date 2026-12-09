import { expect } from "playwright/test";

export async function codeEditorChecks(page, open) {
  const frame = await open("codeeditor");
  await expect(frame.locator('[data-editor-state="ready"]')).toBeVisible();
  const editor = frame.getByRole("textbox", {
    name: "Project code",
    exact: true,
  });
  const mac = await frame.evaluate(() => /Macintosh/.test(navigator.userAgent));
  await editor.focus();
  await page.keyboard.press(mac ? "Meta+a" : "Control+a");
  await page.keyboard.insertText("42");
  await expect(frame.locator("#code-editor-status")).toHaveText(
    "Characters: 2",
  );
  const readonly = page.locator(".docs-properties").getByRole("checkbox", {
    name: "Read-only",
    exact: true,
  });
  await readonly.check();
  await expect(editor).toHaveAttribute("aria-readonly", "true");
  await editor.focus();
  await page.keyboard.insertText("blocked");
  await expect(frame.locator("#code-editor-status")).toHaveText(
    "Characters: 2",
  );
  await readonly.uncheck();
  await expect(editor).toHaveAttribute("aria-readonly", "false");
}
