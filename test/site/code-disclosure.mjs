import { expect } from "playwright/test";

export async function codeDisclosure(page, open) {
  const frame = await open("codeblock");
  const preview = page.locator("iframe");
  const viewer = frame.locator(".meridian-code-viewer");
  const summary = viewer.locator("summary");
  const content = viewer.locator(".meridian-code-content");
  const sectionToggle = page.locator(".docs-example .docs-toggle");
  await sectionToggle.hover();
  const hoverColour = await sectionToggle.evaluate(async (node) => {
    await Promise.all(
      node.getAnimations().map((animation) => animation.finished),
    );
    return getComputedStyle(node).backgroundColor;
  });
  const radius = await sectionToggle.evaluate(
    (node) => getComputedStyle(node).borderRadius,
  );
  const filled = await page
    .locator(".docs-example .docs-section-bar")
    .evaluate((bar) => {
      const width = (selector) =>
        bar.querySelector(selector).getBoundingClientRect().width;
      const style = getComputedStyle(bar);
      const inner =
        bar.clientWidth -
        parseFloat(style.paddingInlineStart) -
        parseFloat(style.paddingInlineEnd);
      return (
        width(".docs-toggle") >=
        inner - width("#standalone-preview") - parseFloat(style.columnGap) - 1
      );
    });
  expect(filled, "Live example hover must fill its header bar").toBe(true);
  const source = await viewer.getAttribute("data-code-source");

  for (const expanded of [false, true]) {
    await summary.focus();
    await summary.press(expanded ? "Space" : "Enter");
    await expect(viewer).toHaveJSProperty("open", expanded);
    await expect(content).toBeVisible({ visible: expanded });
    const height = await frame
      .locator("#demo-root")
      .evaluate((node) => Math.ceil(node.getBoundingClientRect().height));
    await expect
      .poll(() => preview.evaluate((node) => node.offsetHeight), {
        message: "Code previews must shrink to their content when collapsed",
      })
      .toBe(height);
    await summary.hover();
    await expect(summary).toHaveCSS("background-color", hoverColour);
    await expect(summary).toHaveCSS("border-radius", radius);
  }
  await expect(viewer.locator("pre code")).toHaveText(source);
}
