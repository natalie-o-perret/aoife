import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { arch, cpus, platform } from "node:os";
import { chromium, firefox, webkit } from "playwright";
import { samples } from "./benchmark-samples.mjs";
import { serve } from "./serve.mjs";

const engines = { chromium, firefox, webkit };
const names = (process.env.BROWSER ?? "chromium").split(",");
assert.ok(
  names.every((name) => Object.hasOwn(engines, name)),
  "Unknown browser",
);
const records = [];
const server = await serve();
try {
  for (const name of names) {
    const browser = await engines[name].launch({
      executablePath:
        name === "chromium" ? process.env.CHROMIUM_EXECUTABLE : undefined,
    });
    try {
      for (const viewport of [
        { width: 1440, height: 900 },
        { width: 320, height: 900 },
        { width: 900, height: 320 },
      ]) {
        const touch = viewport.width === 320 || viewport.height === 320;
        const context = await browser.newContext({
          viewport,
          reducedMotion: "reduce",
          deviceScaleFactor: 1,
          hasTouch: touch,
          isMobile: touch && name !== "firefox",
        });
        const page = await context.newPage();
        await page.goto(server.url);
        await page.locator('[aria-label="Count"]').waitFor();
        await page.evaluate(() => document.fonts.ready);
        const raw = await samples(page, touch);
        for (const [interaction, values] of Object.entries(raw)) {
          const warm = values.slice(1).sort((a, b) => a - b);
          const record = {
            browser: name,
            version: browser.version(),
            viewport,
            touch,
            input: touch ? "trusted tap/key" : "trusted click/key",
            motion: "reduce",
            cache: "fresh context",
            zoom: 1,
            scale: 1,
            platform: platform(),
            arch: arch(),
            cpu: cpus()[0].model,
            interaction,
            cold: values[0],
            median: (warm[14] + warm[15]) / 2,
            p95: warm[28],
            worst: Math.max(...values),
            samples: values,
            failures: 0,
            discarded: 0,
          };
          records.push(record);
          console.log(JSON.stringify({ ...record, samples: 31 }));
          assert.ok(
            record.p95 <= 100,
            `${name} ${interaction}: p95 over 100ms`,
          );
        }
        await context.close();
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  await writeFile(
    "adapters/vue/dist/benchmarks.json",
    JSON.stringify(records, null, 2),
  );
  await server.close();
}
