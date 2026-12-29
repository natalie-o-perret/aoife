import { mkdir, writeFile } from "node:fs/promises";
import { benchmarkResults } from "../adapters/benchmark-results.mjs";

export async function scrollbarBenchmark(page, thumb) {
  const rows = [];
  for (let iteration = 0; iteration < 21; iteration++) {
    await page.mouse.move(0, 0);
    await thumb.evaluate((element) => {
      window.scrollbarHoverPaint = new Promise((resolve, reject) => {
        element.addEventListener(
          "pointerenter",
          () => {
            const start = performance.now();
            requestAnimationFrame(() => {
              if (getComputedStyle(element).width !== "6px")
                return reject(new Error("Scrollbar did not widen"));
              requestAnimationFrame(() => resolve(performance.now() - start));
            });
          },
          { once: true },
        );
      });
    });
    await thumb.hover();
    rows.push({
      action: "scrollbar-hover",
      cold: iteration === 0,
      milliseconds: await page.evaluate(() => window.scrollbarHoverPaint),
    });
  }
  const results = benchmarkResults(rows);
  await mkdir("test-results", { recursive: true });
  await writeFile(
    "test-results/scrollbar-hover-timing.json",
    JSON.stringify(results, null, 2),
  );
  return results["scrollbar-hover"];
}
