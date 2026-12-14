import { expect } from "playwright/test";

export async function treeGlyphs(properties, toggle, expanded, decoration) {
  const picker = properties.getByRole("combobox", {
    name: "Toggle glyphs",
    exact: true,
  });
  await picker.selectOption("custom");
  const collapsed = properties.getByLabel("Custom collapsed glyph", {
    exact: true,
  });
  const opened = properties.getByLabel("Custom expanded glyph", {
    exact: true,
  });
  await collapsed.fill('"\\');
  await collapsed.press("Tab");
  await opened.fill("⊟");
  await opened.press("Tab");
  const read = () =>
    decoration.evaluate((node) =>
      JSON.parse(getComputedStyle(node, "::after").content),
    );
  const initial = await expanded.getAttribute("aria-expanded");
  await expect.poll(read).toBe(initial === "true" ? "⊟" : '"\\');
  await toggle.click();
  await expect(expanded).toHaveAttribute(
    "aria-expanded",
    initial === "true" ? "false" : "true",
  );
  await expect.poll(read).toBe(initial === "true" ? '"\\' : "⊟");
  await toggle.click();
  await expect(expanded).toHaveAttribute("aria-expanded", initial);
  await picker.selectOption("arrows");
  await expect.poll(read).toBe(initial === "true" ? "▾" : "▸");
}
