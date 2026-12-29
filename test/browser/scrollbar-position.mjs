import { expect } from "playwright/test";

export async function scrollbarPosition(page) {
  await page.evaluate(() => {
    const area = document.createElement("section");
    area.id = "positioned-scrollbars";
    area.innerHTML = `<style id="scroll-position-styles">
      #positioned-scrollbars > div { width: 40px; height: 40px; overflow: auto }
      .scroll-fixed { position: fixed }
      .scroll-absolute { position: absolute }
      .scroll-sticky { position: sticky }
      </style>${["fixed", "absolute", "sticky"]
        .map(
          (position) =>
            `<div id="scroll-${position}" class="scroll-${position}"><div style="height:200px">Content</div></div>`,
        )
        .join("")}`;
    document.querySelector("main").append(area);
    document.head.prepend(area.querySelector("style"));
  });
  for (const position of ["fixed", "absolute", "sticky"]) {
    const area = page.locator(`#scroll-${position}`);
    await expect(area).toHaveAttribute("data-overlayscrollbars");
    await expect(area).toHaveCSS("position", position);
  }
  await page
    .locator("#positioned-scrollbars")
    .evaluate((element) => element.remove());
  await page
    .locator("#scroll-position-styles")
    .evaluate((element) => element.remove());
}
