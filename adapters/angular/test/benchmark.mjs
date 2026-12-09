import { preparePaint } from "./paint.mjs";

export async function benchmark(page, touch) {
  const results = {};
  for (const kind of [touch ? "tap" : "click", "key"]) {
    const timings = [];
    if (kind === "key")
      await page.getByRole("tab", { name: "First", exact: true }).focus();
    for (let index = 0; index < 31; index++) {
      const expected = index % 2 === 0 ? "Second" : "First";
      await page.evaluate(preparePaint, { kind, expected });
      if (kind === "tap") {
        await page.getByRole("button", { name: "Increment" }).tap();
      } else if (kind === "click") {
        await page.getByRole("button", { name: "Increment" }).click();
      } else {
        await page.keyboard.press(index % 2 === 0 ? "End" : "Home");
      }
      timings.push(await page.evaluate(() => window.paintSample));
    }
    const samples = timings.map(({ elapsed }) => elapsed);
    const warm = samples.slice(1).sort((a, b) => a - b);
    results[kind] = {
      cold: samples[0],
      median: (warm[14] + warm[15]) / 2,
      p95: warm[28],
      worst: Math.max(...samples),
      samples,
      timings,
      overBudget: samples.filter((value) => value > 100).length,
      failures: 0,
      discarded: 0,
    };
  }
  return results;
}
