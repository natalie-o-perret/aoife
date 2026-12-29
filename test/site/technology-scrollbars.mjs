import { expect } from "playwright/test";

export async function technologyScrollbars(page, base, technology, custom) {
  for (const [component, selector] of [
    ["applayout", ".drawer-panel"],
    ["scrollarea", ".aoife-scroll-area"],
  ]) {
    await page.goto(
      `${base}/aoife/preview.html?component=${component}&tech=${technology}`,
    );
    await page.waitForFunction(() => document.documentElement.dataset.ready);
    const area = page.locator(selector).first();
    if (custom) {
      await expect(area).toHaveAttribute("data-overlayscrollbars");
      await expect(area.locator(":scope > .os-scrollbar")).toHaveCount(2);
      if (component === "scrollarea") {
        const thumb = area.locator(
          ".os-scrollbar-vertical .os-scrollbar-handle",
        );
        await page.mouse.move(0, 0);
        await expect(thumb).toHaveCSS("width", "4px");
        await thumb.hover();
        await expect(thumb).toHaveCSS("width", "6px");
      }
    } else await expect(area.locator(".os-scrollbar")).toHaveCount(0);
  }
}
