import { expect } from "playwright/test";

export async function captureSnapshot(page, component) {
  await page.evaluate(async () => {
    // Off-screen lazy images never load, and Chromium never settles their decode.
    await Promise.all(
      [...document.images]
        .filter((image) => image.loading !== "lazy")
        .map((image) => image.decode().catch(() => {})),
    );
    for (let frame = 0; frame < 4; frame++)
      await new Promise(requestAnimationFrame);
  });
  if (component === "icons")
    await expect(page.getByRole("status")).toHaveText(
      /^\d+ of \d+ (?:icons|matches, [1-9]\d* icons in the pack)$/,
    );
  const column = page
    .locator('[data-aoife-column-order="true"] th[data-column-id]')
    .first();
  if (await column.count())
    await expect
      .poll(() =>
        column.evaluate((node) =>
          (node.querySelector("button") ?? node).getAttribute(
            "aria-keyshortcuts",
          ),
        ),
      )
      .toContain("Alt");
  return page.evaluate(() => {
    const root = document.getElementById("demo-root");
    const copy = root?.cloneNode(true);
    for (const tooltip of copy?.querySelectorAll(".tooltip-popover") ?? [])
      tooltip.remove();
    for (const bar of copy?.querySelectorAll(".os-scrollbar") ?? [])
      bar.remove();
    for (const node of copy ? [copy, ...copy.querySelectorAll("*")] : [])
      for (const name of [
        "data-overlayscrollbars",
        "data-overlayscrollbars-viewport",
      ])
        node.removeAttribute(name);
    // Engines own generated drawing, cursor DOM and runtime CSS variables.
    for (const chart of copy?.querySelectorAll("[_echarts_instance_]") ?? []) {
      chart.removeAttribute("_echarts_instance_");
      chart.replaceChildren();
    }
    for (const editor of copy?.querySelectorAll("[data-code-editor]") ?? []) {
      editor.replaceChildren();
      for (const name of [...editor.style])
        if (name.startsWith("--vscode-") || name.startsWith("--code-editor"))
          editor.style.removeProperty(name);
    }
    // Overlay placement is measured from live layout on its own schedule.
    for (const overlay of copy?.querySelectorAll('[style*="inset"]') ?? [])
      overlay.style.removeProperty("inset");
    return {
      ready: document.documentElement.dataset.ready,
      technology: document.documentElement.dataset.technology,
      rendered: Boolean(root?.children.length),
      html: copy?.outerHTML,
    };
  });
}
