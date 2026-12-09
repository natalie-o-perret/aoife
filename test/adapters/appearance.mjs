import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

export async function appearance(page, theme) {
  const root = page.locator(".meridian-ui").first();
  assert.equal(await root.getAttribute("data-theme"), "light");
  if (theme === "dark") {
    await page
      .getByRole("button", { name: "Toggle theme", exact: true })
      .click();
    await page.waitForFunction(
      () => document.querySelector(".meridian-ui").dataset.theme === "dark",
    );
  }
  const colour = await root.evaluate((node) =>
    getComputedStyle(node).getPropertyValue("--bg").trim(),
  );
  assert.equal(colour, theme === "dark" ? "#0d0e10" : "#f6f4f8");
  assert.ok(await page.locator(".badge").first().isVisible());
  assert.equal(
    await page.locator(".meridian-message").first().getAttribute("role"),
    "status",
  );
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth,
  );
  assert.equal(overflow, false, "the example must fit the viewport");
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async () => {
    const result = await axe.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
      },
    });
    return result.violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map((node) => node.target),
    }));
  });
  assert.deepEqual(
    violations,
    [],
    "accessible native controls and shared styles",
  );
}
