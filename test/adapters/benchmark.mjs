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
    const selected = '[role="tab"][aria-selected="true"]';
    for (let iteration = 0; iteration < 21; iteration++) {
      const actions = [
        [
          "increment",
          button("Increment"),
          () => document.querySelector('output[aria-label="Count"]').value,
        ],
        [
          "tab-key",
          document.querySelector(selected),
          () => document.querySelector(selected).id,
        ],
        [
          "dialog-open",
          button("Open dialog"),
          () => document.querySelector("dialog").open,
        ],
        [
          "dialog-close",
          button("Confirm"),
          () => document.querySelector("dialog").open,
        ],
      ];
      for (const [action, target, read] of actions) {
        target.scrollIntoView({
          block: "center",
          inline: "nearest",
          behavior: "instant",
        });
        await frame();
        const bounds = target.getBoundingClientRect();
        if (bounds.top >= innerHeight || bounds.bottom <= 0)
          throw new Error(`${action} must be visible before measuring paint`);
        const before = read();
        const start = performance.now();
        if (action === "tab-key") {
          const key =
            getComputedStyle(target).direction === "rtl"
              ? "ArrowLeft"
              : "ArrowRight";
          target.dispatchEvent(
            new KeyboardEvent("keydown", { key, bubbles: true }),
          );
        } else target.click();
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
