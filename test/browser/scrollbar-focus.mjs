import assert from "node:assert/strict";
import { expect } from "playwright/test";

export async function scrollbarFocus(page, area) {
  const fitting = page.locator("#fitting-scroll-area");
  await expect(fitting).toHaveAttribute("data-overlayscrollbars");
  const changes = await fitting.evaluate(
    (element) =>
      new Promise((resolve) => {
        let changes = 0;
        let frames = 0;
        const observer = new MutationObserver(
          (records) => (changes += records.length),
        );
        observer.observe(element, {
          attributes: true,
          attributeFilter: ["data-overlayscrollbars"],
        });
        const paint = () => {
          if (++frames < 6) requestAnimationFrame(paint);
          else {
            observer.disconnect();
            resolve(changes);
          }
        };
        requestAnimationFrame(paint);
      }),
  );
  assert.equal(
    changes,
    0,
    "fitting scroll areas must not repeatedly mount and destroy their scrollbars",
  );
  await area.evaluate((element) => {
    const button = document.createElement("button");
    button.className = "button";
    button.textContent = "Keyboard probe";
    element.querySelector("#content").append(button);
  });
  const button = page.getByRole("button", { name: "Keyboard probe" });
  await area.focus();
  await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS("outline-style", "solid");
  await area.evaluate((element) =>
    element.querySelectorAll(".os-scrollbar").forEach((bar) => bar.remove()),
  );
  await expect(area.locator(".os-scrollbar")).toHaveCount(2);
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS("outline-style", "solid");
}
