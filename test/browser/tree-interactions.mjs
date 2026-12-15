import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { serve } from "./server.mjs";
import { treeConnectors } from "./tree-connectors.mjs";
import { treeControls } from "./tree-controls.mjs";

const server = await serve();
test.after(() => server.close());
const engines = { chromium, firefox, webkit };
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  for (const [width, motion, direction] of [
    [1440, "no-preference", "ltr"],
    [320, "reduce", "rtl"],
  ]) {
    test(`${name} ${width}px: folder double-clicks and root guides`, async () => {
      const browser = await engines[name].launch();
      try {
        const page = await browser.newPage({
          viewport: { width, height: 1000 },
          reducedMotion: motion,
        });
        await page.goto(`${server.url}/test/data.html`);
        await page.waitForFunction(() => window.aoifeReady);
        await page.evaluate(
          (dir) => (document.documentElement.dir = dir),
          direction,
        );
        const tree = page.getByRole("tree", {
          name: "Project files",
          exact: true,
        });
        const folder = tree.locator('[data-tree-id="files-src"]');
        const label = folder.locator(
          ":scope > .aoife-tree-row [data-tree-select]",
        );
        await label.dblclick();
        await expect(folder).toHaveAttribute("aria-expanded", "true");
        assert.equal(await page.evaluate(() => getSelection().toString()), "");
        await treeConnectors(tree);
        await label.dblclick();
        await expect(folder).toHaveAttribute("aria-expanded", "false");
        const leaf = tree.locator('[data-tree-id="files-readme"]');
        assert.equal(
          await leaf
            .locator(":scope > .aoife-tree-row")
            .evaluate(
              (el) => getComputedStyle(el, "::before").borderBlockEndStyle,
            ),
          "dashed",
        );
        assert.equal(
          await leaf
            .locator(":scope > .aoife-tree-row")
            .evaluate(
              (el) => getComputedStyle(el, "::before").borderInlineStartStyle,
            ),
          "dashed",
        );
        await leaf.locator("[data-tree-select]").dblclick();
        await expect(leaf).not.toHaveAttribute("aria-expanded");
        await treeControls(page, tree);
        await tree.evaluate((el) => (el.dataset.treeLines = "false"));
        assert.equal(
          await leaf
            .locator(":scope > .aoife-tree-row")
            .evaluate(
              (el) => getComputedStyle(el, "::before").borderInlineStartWidth,
            ),
          "0px",
        );
      } finally {
        await browser.close();
      }
    });
    test(`${name} ${width}px: short tree motion and reduced motion`, async () => {
      const browser = await engines[name].launch();
      try {
        const page = await browser.newPage({
          viewport: { width, height: 1000 },
          reducedMotion: motion,
        });
        await page.goto(`${server.url}/test/data.html`);
        await page.waitForFunction(() => window.aoifeReady);
        const folder = page.locator('[data-tree-id="files-src"]');
        await folder.scrollIntoViewIfNeeded();
        const result = await folder.evaluate(async (item) => {
          const branch = item.querySelector(':scope > [role="group"]');
          const toggle = item.querySelector("[data-tree-expand]");
          const samples = [],
            durations = [];
          let animatesHeight = false;
          for (let index = 0; index < 21; index++) {
            const changed = new Promise((resolve) => {
              const observer = new MutationObserver(() => {
                observer.disconnect();
                resolve();
              });
              observer.observe(branch, {
                attributes: true,
                attributeFilter: ["hidden"],
              });
            });
            const start = performance.now();
            toggle.click();
            await changed;
            const animations = branch.getAnimations();
            animatesHeight ||= animations.some((animation) =>
              animation.effect
                .getKeyframes()
                .some((frame) => "height" in frame),
            );
            durations.push(
              ...animations.map(
                (animation) => animation.effect.getTiming().duration,
              ),
            );
            await Promise.all(
              animations.map((animation) => animation.finished),
            );
            await new Promise(requestAnimationFrame);
            samples.push(performance.now() - start);
          }
          return {
            first: samples[0],
            p95: samples.slice(1).sort((a, b) => a - b)[18],
            durations,
            animatesHeight,
          };
        });
        console.log(
          `${name} ${width}px tree: first=${result.first.toFixed(1)}ms warm-p95=${result.p95.toFixed(1)}ms duration=${Math.max(0, ...result.durations)}ms`,
        );
        assert.ok(
          result.durations.every((duration) => duration <= 80),
          "tree animation must finish within 80ms",
        );
        assert.equal(
          result.animatesHeight,
          false,
          "disclosure must not animate layout height",
        );
        if (motion === "reduce") assert.equal(result.durations.length, 0);
      } finally {
        await browser.close();
      }
    });
  }
}
