import { writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { arch, cpus, platform, release } from "node:os";

export async function report(directory, label, browser, scenario, samples) {
  await writeFile(
    `${directory}/${label}-${Date.now()}.json`,
    JSON.stringify(
      {
        label,
        browser: browser.version(),
        mobileEmulation:
          scenario.touch && browser.browserType().name() !== "firefox",
        machine: {
          cpu: cpus()[0]?.model,
          arch: arch(),
          os: platform(),
          release: release(),
          node: process.version,
        },
        scenario,
        motion: "reduce",
        deviceScale: 1,
        zoom: 1,
        cache: "fresh context",
        samples,
      },
      null,
      2,
    ),
  );
  const summary = Object.fromEntries(
    Object.entries(samples).map(([key, { cold, median, p95 }]) => [
      key,
      { cold, median, p95 },
    ]),
  );
  console.log(label, JSON.stringify(summary));
  for (const [kind, { p95 }] of Object.entries(samples)) {
    assert.ok(p95 <= 100, `${kind} p95 ${p95}ms exceeds 100ms`);
  }
}
