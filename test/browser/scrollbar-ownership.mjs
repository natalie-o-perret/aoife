import { expect } from "playwright/test";

export async function scrollbarOwnership(page) {
  await page.evaluate(async () => {
    const root = document.createElement("section");
    root.className = "aoife";
    root.innerHTML =
      '<div id="second-area" style="height:40px;width:40px;overflow:auto"><div style="height:200px">Second root</div></div>';
    document.body.append(root);
    const { mountScrollbars } =
      await import("/src/aoife/scrollbars_loader_ffi.mjs");
    window.secondBars = mountScrollbars(root);
  });
  await expect(page.locator("#second-area")).toHaveAttribute(
    "data-overlayscrollbars",
  );
  await page.evaluate(() => bars.dispose());
  await expect(page.locator(".aoife-scroll-area .aoife-scrollbar")).toHaveCount(
    0,
  );
  await expect(page.locator("body > .aoife-scrollbar")).toHaveCount(2);
  await page.evaluate(() => secondBars.dispose());
  await expect(page.locator(".aoife-scrollbar")).toHaveCount(0);
}
