import assert from "node:assert/strict";

export async function benchmark(page) {
  const samples = await page.evaluate(async () => {
    const button = (text) =>
      [...document.querySelectorAll("button")].find(
        (node) => node.textContent.trim() === text,
      );
    const root = document.querySelector(".meridian-ui");
    const count = document.querySelector('output[aria-label="Count"]');
    const dialog = document.querySelector("dialog");
    const opener = button("Open dialog");
    async function measure(action, ready) {
      const start = performance.now();
      action();
      return new Promise((resolve, reject) => {
        function painted() {
          if (performance.now() - start > 1000)
            return reject(new Error("Update did not paint"));
          if (!ready()) return requestAnimationFrame(painted);
          requestAnimationFrame(() => resolve(performance.now() - start));
        }
        requestAnimationFrame(painted);
      });
    }
    const results = [];
    for (let iteration = 0; iteration < 33; iteration++) {
      const expectedTheme = root.dataset.theme === "light" ? "dark" : "light";
      const expectedCount = Number(count.textContent) + 1;
      const selected = document.querySelector("[role=tab][aria-selected=true]");
      const next = [
        ...document.querySelectorAll("[role=tab]:not(:disabled)"),
      ].find((node) => node !== selected);
      results.push({
        phase: iteration === 0 ? "cold" : iteration < 3 ? "warmup" : "warm",
        theme: await measure(
          () => button("Toggle theme").click(),
          () => root.dataset.theme === expectedTheme,
        ),
        count: await measure(
          () => button("Increment").click(),
          () => Number(count.textContent) === expectedCount,
        ),
        tab: await measure(
          () => next.click(),
          () => next.getAttribute("aria-selected") === "true",
        ),
        open: await measure(
          () => {
            opener.focus();
            opener.click();
          },
          () => dialog.open && dialog.contains(document.activeElement),
        ),
        close: await measure(
          () => dialog.querySelector("button").click(),
          () => !dialog.open && document.activeElement === opener,
        ),
      });
    }
    return results;
  });
  const summary = Object.fromEntries(
    ["theme", "count", "tab", "open", "close"].map((key) => {
      const warm = samples
        .filter((sample) => sample.phase === "warm")
        .map((sample) => sample[key])
        .sort((a, b) => a - b);
      const result = {
        cold: samples[0][key],
        samples: warm.length,
        median: (warm[14] + warm[15]) / 2,
        p95: warm[28],
        worst: warm.at(-1),
      };
      assert.ok(
        result.p95 <= 100,
        `${key} p95 ${result.p95}ms exceeds the initial 100ms budget`,
      );
      return [key, result];
    }),
  );
  return {
    summary,
    samples,
    budgetMs: 100,
    discarded: "2 warmup cycles per interaction",
    baseline: "new adapter, no comparison",
    interaction:
      "programmatic click to painted update, not hardware input latency",
  };
}
