import assert from "node:assert/strict";
import { test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";
import { nativeChecks } from "./native-checks.mjs";
import { dialogChecks } from "./dialog-checks.mjs";
import { tabsChecks } from "./tabs-checks.mjs";
import { installThemeProbe, rootChecks } from "./root-checks.mjs";

test("React adapters preserve framework ownership and native behaviour", async (t) => {
  const root = fileURLToPath(new URL("../../../", import.meta.url));
  const bundle = await build({
    absWorkingDir: root,
    entryPoints: ["adapters/react/test/fixture.tsx"],
    bundle: true,
    write: false,
    format: "esm",
  });
  const css = await readFile(
    new URL("../../../packages/core/dist/meridian-ui.css", import.meta.url),
  );
  const server = createServer((request, response) => {
    if (request.url === "/fixture.js") {
      response.setHeader("content-type", "text/javascript");
      response.end(bundle.outputFiles[0].contents);
    } else if (request.url === "/styles.css") {
      response.setHeader("content-type", "text/css");
      response.end(css);
    } else {
      response.setHeader("content-type", "text/html");
      response.end(
        '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Adapter test</title><link rel="stylesheet" href="/styles.css"><div id="app"></div><script type="module" src="/fixture.js"></script></html>',
      );
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
    headless: true,
  });
  t.after(() => browser.close());
  const context = await browser.newContext({
    viewport: { width: Number(process.env.WIDTH || 1440), height: 900 },
    reducedMotion: "reduce",
    isMobile: process.env.MOBILE === "1",
    hasTouch: process.env.MOBILE === "1",
  });
  for (const check of [nativeChecks, dialogChecks, tabsChecks, rootChecks]) {
    await t.test(check.name, async () => {
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await installThemeProbe(page);
      await page.goto(`http://127.0.0.1:${server.address().port}/`);
      await page.getByRole("button", { name: "Toggle root" }).waitFor();
      await check(page);
      assert.deepEqual(errors, []);
      await page.close();
    });
  }
});
