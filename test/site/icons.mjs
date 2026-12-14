import { expect } from "playwright/test";

export async function infrastructureIcons(page, frame) {
  const form = page.getByRole("form", {
    name: "Icons preview properties",
    exact: true,
  });
  const category = form.getByRole("combobox", {
    name: "Category",
    exact: true,
  });
  for (const name of [
    "cloud",
    "compute",
    "storage",
    "networking",
    "containers",
    "operations",
  ]) {
    await category.selectOption(name);
    await expect(frame.locator(".demo-icon-grid svg")).toHaveCount(9);
    await expect(frame.getByRole("status")).toHaveText("9 of 200 icons");
  }
  await category.selectOption("storage");
  await form
    .getByRole("textbox", { name: "Search icons", exact: true })
    .fill("s3");
  await form
    .getByRole("textbox", { name: "Search icons", exact: true })
    .press("Tab");
  await expect(frame.locator(".demo-icon-grid svg")).toHaveCount(1);
  await expect(frame.locator(".demo-icon-grid")).toHaveText(
    "S3 object storage",
  );
  await form
    .getByRole("combobox", { name: "Icon treatment", exact: true })
    .selectOption("duotone");
  await expect(frame.locator(".demo-icon-grid svg")).toHaveAttribute(
    "data-icon-style",
    "duotone",
  );
  await form
    .getByRole("combobox", { name: "Icon pack", exact: true })
    .selectOption("devicon");
  for (const language of ["fsharp", "kotlin", "clojure", "java"]) {
    const search = form.getByRole("textbox", {
      name: "Search icons",
      exact: true,
    });
    await search.fill(language);
    await search.press("Tab");
    const icon = frame.locator(`.aoife-pack-devicon-${language}`);
    await expect(icon).toBeVisible();
    await expect
      .poll(() =>
        icon.evaluate((node) => getComputedStyle(node).backgroundImage),
      )
      .toContain(`/${language}.svg`);
  }
  await form
    .getByRole("combobox", { name: "Icon pack", exact: true })
    .selectOption("emoji");
  const search = form.getByRole("textbox", {
    name: "Search icons",
    exact: true,
  });
  await search.fill("cat");
  await search.press("Tab");
  await expect
    .poll(() =>
      frame
        .locator(".aoife-pack-icon[data-colour]")
        .first()
        .evaluate((node) => getComputedStyle(node).backgroundImage),
    )
    .toContain(".svg");
}
