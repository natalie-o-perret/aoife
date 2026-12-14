import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { serve } from "./server.mjs";

const server = await serve();
test.after(() => server.close());
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  for (const reducedMotion of ["no-preference", "reduce"]) {
    test(`${name} ${reducedMotion}: only snapshot collapsing descendants`, async () => {
      const browser = await { chromium, firefox, webkit }[name].launch();
      try {
        const page = await browser.newPage({ reducedMotion });
        await page.goto(`${server.url}/test/data.html`);
        const result = await page.evaluate(async () => {
          const { setupTrees } = await import("/src/aoife/tree_ffi.mjs");
          const root = document.createElement("div");
          root.className = "aoife";
          const row = (id, depth, content = id) =>
            `<tr data-tree-row="${id}" data-tree-depth="${depth}"><th>${content}</th></tr>`;
          root.innerHTML = `<table><tbody>${row("parent", 0, '<button data-tree-table-toggle="parent" aria-expanded="false">Parent</button>')}${Array.from({ length: 1000 }, (_, i) => row(`sibling-${i}`, 0)).join("")}</tbody></table>`;
          document.body.append(root);
          const controller = new AbortController();
          const sync = setupTrees(root, controller.signal);
          const button = root.querySelector("button");
          const clones = [],
            durations = [],
            samples = [];
          const nativeClone = HTMLTableRowElement.prototype.cloneNode;
          HTMLTableRowElement.prototype.cloneNode = function (...args) {
            clones.push(this.dataset.treeRow);
            return nativeClone.apply(this, args);
          };
          button.addEventListener("click", () => {
            const expanded = button.getAttribute("aria-expanded") === "true";
            button.setAttribute("aria-expanded", String(!expanded));
            if (expanded)
              root
                .querySelectorAll('[data-tree-depth="1"]')
                .forEach((el) => el.remove());
            else
              button
                .closest("tr")
                .insertAdjacentHTML("afterend", row("child", 1));
            sync();
          });
          try {
            for (let i = 0; i < 22; i++) {
              const start = performance.now();
              button.click();
              const animations = root.getAnimations({ subtree: true });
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
              clones,
              durations,
              first: samples[0],
              p95: samples.slice(2).sort((a, b) => a - b)[18],
              ghosts: root.querySelectorAll('[aria-hidden="true"]').length,
            };
          } finally {
            HTMLTableRowElement.prototype.cloneNode = nativeClone;
            controller.abort();
            root.remove();
          }
        });
        console.log(
          `${name} ${reducedMotion}: first=${result.first.toFixed(1)}ms warm-p95=${result.p95.toFixed(1)}ms clones=${result.clones.length}`,
        );
        assert.ok(
          result.clones.every((id) => id === "child"),
          "unrelated rows must never be cloned",
        );
        assert.equal(result.clones.length, reducedMotion === "reduce" ? 0 : 11);
        assert.ok(result.durations.every((duration) => duration <= 80));
        if (reducedMotion === "reduce")
          assert.equal(result.durations.length, 0);
        assert.equal(result.ghosts, 0);
      } finally {
        await browser.close();
      }
    });
  }
}
