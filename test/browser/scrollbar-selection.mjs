import { expect } from "playwright/test";

export async function scrollbarSelection(page) {
  const text = "First line\nSecond line";
  await page.evaluate((text) => {
    const source = document.createElement("pre");
    source.id = "scroll-copy-source";
    source.tabIndex = 0;
    source.style.cssText = "width:40px;height:40px;overflow:auto";
    source.textContent = text;
    const probe = document.createElement("textarea");
    probe.id = "scroll-copy-probe";
    document.querySelector("main").append(source, probe);
  }, text);
  const source = page.locator("#scroll-copy-source");
  await expect(source).toHaveAttribute("data-overlayscrollbars");
  await source.focus();
  await source.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
  });
  await page.keyboard.press("ControlOrMeta+c");
  await page.locator("#scroll-copy-probe").focus();
  await page.keyboard.press("ControlOrMeta+v");
  await expect(page.locator("#scroll-copy-probe")).toHaveValue(text);
  await page
    .locator("#scroll-copy-source, #scroll-copy-probe")
    .evaluateAll((elements) => elements.forEach((element) => element.remove()));
}
