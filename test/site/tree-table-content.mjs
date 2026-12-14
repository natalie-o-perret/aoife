import assert from "node:assert/strict";
import { expect } from "playwright/test";
import { treeTableControls } from "./tree-table-controls.mjs";
import { treeTableConnectors } from "./tree-table-connectors.mjs";

export async function treeTableContent(frame, properties) {
  for (const id of ["root-readme", "root-config", "root-image"]) {
    const row = frame.locator(`[data-tree-row="${id}"]`);
    await expect(row).toHaveAttribute("data-tree-depth", "0");
    await expect(row.locator(".aoife-icon, .aoife-pack-icon")).toHaveCount(1);
    await expect(row.locator("[data-tree-table-toggle]")).toHaveCount(0);
  }
  const languages = [
    "html",
    "css",
    "csharp",
    "java",
    "clojure",
    "js",
    "ts",
    "fsharp",
    "kotlin",
  ];
  const masks = new Set();
  for (const language of languages) {
    const row = frame.locator(`[data-tree-row="root-${language}"]`);
    await expect(row).toHaveAttribute("data-tree-depth", "0");
    const icon = row.locator(".aoife-pack-icon");
    await expect(icon).toHaveAttribute("aria-hidden", "true");
    await expect
      .poll(() =>
        icon.evaluate((node) => getComputedStyle(node).backgroundImage),
      )
      .toContain(".svg");
    masks.add(
      await icon.evaluate((node) => getComputedStyle(node).backgroundImage),
    );
    await expect(row.locator("[data-tree-table-toggle]")).toHaveCount(0);
  }
  assert.equal(masks.size, languages.length, "distinct language icons");
  await expect(frame.locator('tr[data-tree-depth="4"]')).toHaveCount(4);
  const leaves = frame.locator("tbody tr:not(:has([data-tree-table-toggle]))");
  const paths = () =>
    leaves
      .locator("svg path")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("d")));
  assert.equal(new Set(await paths()).size, 5, "non-language file icons");
  const icons = properties.getByRole("combobox", {
    name: "Node icons",
    exact: true,
  });
  await icons.selectOption("uniform");
  await expect.poll(async () => new Set(await paths()).size).toBe(1);
  await icons.selectOption("none");
  await expect(frame.locator(".aoife-tree-table-label svg")).toHaveCount(0);
  await expect(frame.locator(".aoife-tree-table .aoife-pack-icon")).toHaveCount(
    0,
  );
  await expect(frame.locator('[data-tree-row="button-source"]')).toContainText(
    "Button.gleam",
  );
  await icons.selectOption("types");
  await expect.poll(async () => new Set(await paths()).size).toBe(5);
  const toggle = frame.locator('[data-tree-table-toggle="design"]');
  const openIcon = await toggle.locator("svg path").getAttribute("d");
  await toggle.click();
  await expect(frame.locator('[data-tree-row="button-source"]')).toHaveCount(0);
  assert.notEqual(await toggle.locator("svg path").getAttribute("d"), openIcon);
  await toggle.click();
  await expect(frame.locator('[data-tree-row="button-source"]')).toBeVisible();
  assert.equal(await toggle.locator("svg path").getAttribute("d"), openIcon);
  await treeTableConnectors(frame);
  await treeTableControls(frame, properties);
}
