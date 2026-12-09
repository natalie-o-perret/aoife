import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { forms } from "./forms.mjs";
import { widgets } from "./widgets.mjs";
import { appearance } from "./appearance.mjs";
import { benchmark, machine } from "./benchmark.mjs";
import { conformance } from "./conformance.mjs";

export async function checkScenario(browser, name, adapter, scenario, url) {
  const label = `${name}-${adapter}-${scenario.width}`;
  const context = await browser.newContext({
    viewport: { width: scenario.width, height: scenario.height },
    reducedMotion: "reduce",
    colorScheme: scenario.theme,
    hasTouch: scenario.touch,
    isMobile: scenario.touch && name !== "firefox",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400)
      errors.push(`${response.status()} ${new URL(response.url()).pathname}`);
  });
  try {
    await page.goto(`${url}/${adapter}/`);
    await page
      .getByRole("button", { name: "Increment", exact: true })
      .waitFor();
    await page.evaluate((dir) => {
      document.documentElement.dir = dir;
    }, scenario.direction);
    await forms(page, scenario.touch);
    await widgets(page, scenario.direction, scenario.touch);
    await appearance(page, scenario.theme);
    await page.screenshot({
      path: `test-results/adapters/${label}.png`,
      fullPage: true,
    });
    await page.reload();
    await page
      .getByRole("button", { name: "Increment", exact: true })
      .waitFor();
    await page.evaluate((dir) => {
      document.documentElement.dir = dir;
    }, scenario.direction);
    if (scenario.theme === "dark")
      await page
        .getByRole("button", { name: "Toggle theme", exact: true })
        .click();
    const timings = await benchmark(page);
    await writeFile(
      `test-results/adapters/${label}.json`,
      JSON.stringify(
        {
          browser: name,
          version: browser.version(),
          adapter,
          ...scenario,
          motion: "reduce",
          input: "scripted click/key",
          machine,
          budget: 100,
          timings,
        },
        null,
        2,
      ),
    );
    assert.deepEqual(errors, [], "no runtime errors or missing assets");
    for (const [action, timing] of Object.entries(timings))
      assert.ok(
        timing.p95 <= 100,
        `${action}: p95 ${timing.p95.toFixed(1)}ms exceeds 100ms`,
      );
    await conformance(page, adapter, url);
    assert.deepEqual(
      errors,
      [],
      "no runtime errors in framework conformance checks",
    );
    console.log(
      `PASS ${label}: controls, tabs, dialogs, remount, axe, p95 <= 100ms`,
    );
  } catch (error) {
    await page.screenshot({
      path: `test-results/adapters/${label}-failure.png`,
      fullPage: true,
    });
    throw new Error(`${label}: ${error.message}\n${errors.join("\n")}`, {
      cause: error,
    });
  } finally {
    await context.close();
  }
}
