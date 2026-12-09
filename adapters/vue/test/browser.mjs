import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { serve } from "./serve.mjs";
import { exampleChecks } from "./example-checks.mjs";
import { nativeChecks } from "./native-checks.mjs";
import { dialogChecks } from "./dialog-checks.mjs";
import { tabChecks } from "./tab-checks.mjs";
import { themeChecks, trackThemes } from "./theme-checks.mjs";

const engines = { chromium, firefox, webkit };
const names = (process.env.BROWSER ?? "chromium").split(",");
assert.ok(
  names.every((name) => Object.hasOwn(engines, name)),
  "Unknown browser",
);
const server = await serve();
try {
  for (const name of names) {
    const browser = await engines[name].launch({
      executablePath:
        name === "chromium" ? process.env.CHROMIUM_EXECUTABLE : undefined,
    });
    try {
      for (const width of [1440, 320]) {
        const context = await browser.newContext({
          viewport: { width, height: 900 },
          reducedMotion: "reduce",
          colorScheme: "light",
          hasTouch: width === 320,
          isMobile: width === 320 && name !== "firefox",
        });
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await trackThemes(page);
        await page.goto(server.url);
        await exampleChecks(page);
        await page.goto(`${server.url}/fixture.html`);
        await nativeChecks(page);
        await dialogChecks(page);
        await tabChecks(page);
        await themeChecks(page);
        assert.deepEqual(errors, []);
        console.log(
          `${name} ${browser.version()} ${width}px: example, forms, dialog, tabs and cleanup passed`,
        );
        await context.close();
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
