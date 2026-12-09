import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium, firefox, webkit } from "playwright";
import { serve } from "../../../test/browser/server.mjs";
import { controls } from "./controls.mjs";
import { tabs } from "./tabs.mjs";
import { dialog } from "./dialog.mjs";
import { lifecycle, watchTheme } from "./lifecycle.mjs";
import { controlled } from "./controlled.mjs";
import { benchmark } from "./benchmark.mjs";
import { report } from "./report.mjs";
import { accessibility } from "./accessibility.mjs";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const engines = { chromium, firefox, webkit };
const names = (process.env.BROWSER ?? "chromium,firefox,webkit").split(",");
assert.ok(
  names.every((name) => Object.hasOwn(engines, name)),
  "Unknown browser",
);
const scenarios = [
  { width: 1440, height: 1000, direction: "ltr", touch: false },
  { width: 320, height: 900, direction: "rtl", touch: false },
  { width: 390, height: 844, direction: "ltr", touch: true },
  { width: 844, height: 390, direction: "ltr", touch: true },
];
let server;
before(async () => {
  await build({
    entryPoints: [`${root}adapters/angular/test/fixture.ts`],
    outfile: `${root}adapters/angular/test/dist/fixture.js`,
    tsconfig: `${root}examples/adapters/angular/tsconfig.json`,
    bundle: true,
    format: "esm",
    target: "es2022",
  });
  await mkdir(`${root}test-results`, { recursive: true });
  server = await serve(root);
});
after(async () => server?.close());

for (const name of names) {
  for (const scenario of scenarios) {
    const label = `angular-${name}-${scenario.width}-${scenario.touch ? "touch" : scenario.direction}`;
    test(label, async () => {
      const browser = await engines[name].launch();
      const context = await browser.newContext({
        viewport: { width: scenario.width, height: scenario.height },
        reducedMotion: "reduce",
        hasTouch: scenario.touch,
        isMobile: scenario.touch && name !== "firefox",
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      try {
        await page.goto(`${server.url}/examples/adapters/angular/dist/`);
        await page.getByRole("button", { name: "Increment" }).waitFor();
        await page.evaluate(
          (dir) => (document.documentElement.dir = dir),
          scenario.direction,
        );
        assert.equal(await page.getByLabel("Count").textContent(), "0");
        const samples = await benchmark(page, scenario.touch);
        await report(`${root}test-results`, label, browser, scenario, samples);
        await accessibility(page);
        await controls(page);
        await tabs(page, scenario);
        await dialog(page);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        await page.screenshot({
          path: `${root}test-results/${label}.png`,
          fullPage: true,
        });
        await watchTheme(page);
        await page.goto(`${server.url}/adapters/angular/test/fixture.html`);
        await page.getByRole("button", { name: "Toggle fixture" }).waitFor();
        await lifecycle(page);
        await controlled(page);
        assert.deepEqual(errors, []);
      } finally {
        await browser.close();
      }
    });
  }
}
