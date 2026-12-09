import { cpus, platform, release } from "node:os";

export const machine = {
  node: process.version,
  os: platform(),
  kernel: release(),
  cpu: cpus()[0]?.model,
  logicalCpus: cpus().length,
};

export async function benchmark(page) {
  const samples = await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    const button = (label) =>
      [...document.querySelectorAll("button")].find(
        (node) => node.textContent.trim() === label,
      );
    const results = [];
    for (let iteration = 0; iteration < 21; iteration++) {
      const actions = [
        [
          "increment",
          () => button("Increment").click(),
          () => document.querySelector('output[aria-label="Count"]').value,
        ],
        [
          "tab-key",
          () => {
            const tab = document.querySelector(
              '[role="tab"][aria-selected="true"]',
            );
            const key =
              getComputedStyle(tab).direction === "rtl"
                ? "ArrowLeft"
                : "ArrowRight";
            tab.dispatchEvent(
              new KeyboardEvent("keydown", { key, bubbles: true }),
            );
          },
          () => document.querySelector('[role="tab"][aria-selected="true"]').id,
        ],
        [
          "dialog-open",
          () => button("Open dialog").click(),
          () => document.querySelector("dialog").open,
        ],
        [
          "dialog-close",
          () => button("Confirm").click(),
          () => document.querySelector("dialog").open,
        ],
      ];
      for (const [action, run, read] of actions) {
        const before = read();
        const start = performance.now();
        run();
        let changed = false;
        for (let attempt = 0; attempt < 10 && !changed; attempt++) {
          await frame();
          changed = read() !== before;
        }
        if (!changed) throw new Error(`${action} did not update`);
        await frame();
        results.push({
          action,
          cold: iteration === 0,
          milliseconds: performance.now() - start,
        });
      }
    }
    return results;
  });
  const result = {};
  for (const action of new Set(samples.map((sample) => sample.action))) {
    const rows = samples.filter((sample) => sample.action === action);
    const warm = rows
      .filter((sample) => !sample.cold)
      .map((sample) => sample.milliseconds)
      .sort((a, b) => a - b);
    const p95 = warm[Math.ceil(warm.length * 0.95) - 1];
    result[action] = {
      cold: rows[0].milliseconds,
      p50: warm[9],
      p95,
      max: warm.at(-1),
      samples: warm.length,
      raw: rows,
    };
  }
  return result;
}
