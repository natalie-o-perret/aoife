import assert from "node:assert/strict";
import { expect } from "playwright/test";
import { treeTableContent } from "./tree-table-content.mjs";
import { treeGlyphs } from "./tree-glyphs.mjs";

export async function treeAppearance(page, open) {
  for (const [id, name] of [
    ["tree", "Tree"],
    ["treeselect", "TreeSelect"],
    ["filetree", "FileTree"],
    ["treetable", "TreeTable"],
  ]) {
    const frame = await open(id);
    const properties = page.getByRole("form", {
      name: `${name} preview properties`,
      exact: true,
    });
    const table = id === "treetable";
    if (table) await treeTableContent(frame, properties);
    const tree = frame.locator(
      table
        ? ".aoife-table-scroll"
        : id === "treeselect"
          ? ".aoife-tree-select"
          : ".aoife-tree",
    );
    const toggle = frame
      .locator(table ? "[data-tree-table-toggle]" : "[data-tree-expand]")
      .first();
    const expanded = table
      ? toggle
      : frame.locator('[role="treeitem"][aria-expanded]').first();
    const branch = frame.locator(table ? "tbody" : '[role="group"]').first();
    await branch.evaluate((node) => {
      window.treeMotion = [];
      window.treeMotionObserver = new MutationObserver(() => {
        window.treeMotion.push(
          node
            .getAnimations({ subtree: true })
            .filter(
              (animation) =>
                !("transitionProperty" in animation) &&
                animation.animationName !== "aoife-ripple",
            ).length,
        );
      });
      window.treeMotionObserver.observe(node, {
        subtree: true,
        childList: true,
        attributes: true,
      });
    });
    for (const [label, attribute] of [
      ["Dashed tree lines", "data-tree-lines"],
      ["Boxed +/- toggles", "data-tree-boxes"],
    ]) {
      await properties.getByLabel(label, { exact: true }).uncheck();
      await expect(tree).toHaveAttribute(attribute, "false");
      await properties.getByLabel(label, { exact: true }).check();
      await expect(tree).toHaveAttribute(attribute, "true");
    }
    await properties
      .getByRole("combobox", { name: "Toggle glyphs", exact: true })
      .selectOption("arrows");
    await properties
      .getByLabel("Toggle box size (px)", { exact: true })
      .fill("12");
    await properties
      .getByLabel("Toggle border width (px)", { exact: true })
      .fill("2");
    await properties
      .getByLabel("Accent-coloured toggles", { exact: true })
      .check();
    const decoration = table ? toggle.locator(".aoife-tree-toggle") : toggle;
    await properties.getByLabel("Show +/- toggles", { exact: true }).uncheck();
    await expect(decoration).toBeHidden();
    await properties.getByLabel("Show +/- toggles", { exact: true }).check();
    await expect(decoration).toBeVisible();
    if (id === "filetree") {
      const state = await expanded.getAttribute("aria-expanded");
      const label = expanded.locator(
        ":scope > .aoife-tree-row [data-tree-select]",
      );
      const activation = properties.getByRole("combobox", {
        name: "Expand folders on",
        exact: true,
      });
      await activation.selectOption("single");
      await expect(tree).toHaveAttribute("data-tree-expand-on", "single");
      await label.click();
      await expect(expanded).toHaveAttribute(
        "aria-expanded",
        state === "true" ? "false" : "true",
      );
      await label.click();
      await expect(expanded).toHaveAttribute("aria-expanded", state);
      await activation.selectOption("double");
    }
    await expect
      .poll(() =>
        decoration.evaluate((el) => getComputedStyle(el, "::before").width),
      )
      .toBe("12px");
    await expect
      .poll(() =>
        decoration.evaluate(
          (el) => getComputedStyle(el, "::before").borderWidth,
        ),
      )
      .toBe("2px");
    await expect
      .poll(() =>
        decoration.evaluate((el) => {
          const style = getComputedStyle(el);
          return (
            style.getPropertyValue("--tree-toggle-colour").trim() ===
            style.getPropertyValue("--accent").trim()
          );
        }),
      )
      .toBe(true);
    const custom = await decoration.evaluate((el) => ({
      glyph: getComputedStyle(el, "::after").content,
      border: getComputedStyle(el, "::before").borderWidth,
      colour: getComputedStyle(el).color,
    }));
    assert.ok(
      custom.glyph.includes(
        (await expanded.getAttribute("aria-expanded")) === "true" ? "▾" : "▸",
      ),
    );
    assert.equal(custom.border, "2px");
    assert.notEqual(custom.colour, "transparent");
    await treeGlyphs(properties, toggle, expanded, decoration);
    await toggle.scrollIntoViewIfNeeded();
    const initial = await expanded.getAttribute("aria-expanded");
    await toggle.click();
    await expect(expanded).toHaveAttribute(
      "aria-expanded",
      initial === "true" ? "false" : "true",
    );
    await expect
      .poll(() =>
        branch.evaluate(
          (node) =>
            node
              .getAnimations({ subtree: true })
              .filter(
                (animation) =>
                  !("transitionProperty" in animation) &&
                  animation.animationName !== "aoife-ripple",
              ).length,
        ),
      )
      .toBe(0);
    await toggle.click();
    await expect(expanded).toHaveAttribute("aria-expanded", initial);
    await expect
      .poll(() =>
        branch.evaluate(
          (node) =>
            node
              .getAnimations({ subtree: true })
              .filter(
                (animation) =>
                  !("transitionProperty" in animation) &&
                  animation.animationName !== "aoife-ripple",
              ).length,
        ),
      )
      .toBe(0);
    const motion = await frame.evaluate(() => {
      window.treeMotionObserver.disconnect();
      return {
        reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
        samples: window.treeMotion,
      };
    });
    assert.ok(
      motion.reduced
        ? motion.samples.every((count) => count === 0)
        : motion.samples.some((count) => count > 0),
      `${name}: expansion/collapse honours reduced motion`,
    );
    await properties
      .getByLabel("Expand/collapse animation", { exact: true })
      .uncheck();
    await expect(tree).toHaveAttribute("data-tree-animate", "false");
    await toggle.click();
    assert.equal(
      await branch.evaluate(
        (node) =>
          node
            .getAnimations({ subtree: true })
            .filter(
              (animation) =>
                !("transitionProperty" in animation) &&
                animation.animationName !== "aoife-ripple",
            ).length,
      ),
      0,
      `${name}: explicit animation opt-out`,
    );
    await toggle.click();
    await properties
      .getByLabel("Expand/collapse animation", { exact: true })
      .check();
    for (let index = 0; index < 4; index++) await toggle.click({ delay: 5 });
    await expect(expanded).toHaveAttribute("aria-expanded", initial);
    await expect
      .poll(() =>
        branch.evaluate(
          (node) =>
            node
              .getAnimations({ subtree: true })
              .filter(
                (animation) =>
                  !("transitionProperty" in animation) &&
                  animation.animationName !== "aoife-ripple",
              ).length,
        ),
      )
      .toBe(0);
    if (table) {
      assert.equal(
        await frame
          .locator("thead th")
          .first()
          .evaluate((node) => getComputedStyle(node, "::before").content),
        "none",
        "Tree lines belong to body rows, not table headings",
      );
      await expect(frame.locator('tbody tr[aria-hidden="true"]')).toHaveCount(
        0,
      );
      await toggle.focus();
      assert.ok(
        await toggle.evaluate((node) => {
          const bounds = node.getBoundingClientRect();
          const scroll = node
            .closest(".aoife-table-scroll")
            .getBoundingClientRect();
          return bounds.left >= scroll.left && bounds.right <= scroll.right;
        }),
        "TreeTable focus stays inside its scroll region",
      );
    }
  }
}
