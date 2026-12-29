import { expect } from "playwright/test";

export async function scrollbarFrameFocus(page) {
  await page.evaluate(() => {
    const frame = document.createElement("iframe");
    frame.id = "scrollbar-frame";
    frame.srcdoc = `<main class="aoife"><div id="frame-area" style="width:100px;height:40px;overflow:auto">
      <button id="frame-button">Frame control</button><div style="height:200px">Content</div></div></main>`;
    document.body.append(frame);
  });
  const frame = page.frameLocator("#scrollbar-frame");
  const area = frame.locator("#frame-area");
  await expect(area).toBeVisible();
  const button = page.getByRole("button", { name: "Keyboard probe" });
  await button.focus();
  await area.evaluate(async () => {
    const { mountScrollbars } = await import(
      new URL("/src/aoife/scrollbars_loader_ffi.mjs", parent.location.href).href
    );
    window.mountFrameScrollbars = () =>
      mountScrollbars(document.querySelector("main"));
    window.frameBars = mountFrameScrollbars();
  });
  await expect(area).toHaveAttribute("data-overlayscrollbars");
  await expect(button).toBeFocused();
  await frame.locator("#frame-button").focus();
  await button.focus();
  await area.evaluate(() => {
    frameBars.dispose();
    window.frameBars = mountFrameScrollbars();
  });
  await expect(area).toHaveAttribute("data-overlayscrollbars");
  await expect(button).toBeFocused();
  await area.evaluate(() => frameBars.dispose());
  await page
    .locator("#scrollbar-frame")
    .evaluate((element) => element.remove());
}
