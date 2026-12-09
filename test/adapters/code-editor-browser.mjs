import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { serve } from "../browser/server.mjs";
import { checkEditor } from "./code-editor-checks.mjs";
import { createRequire } from "node:module";

const directory = "test-results/code-editor-browser";
const server = await serve();
test.after(() => server.close());
const engines = { chromium, firefox, webkit };
const require = createRequire(import.meta.url);
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  test(`${name}: native code editor bindings`, async () => {
    const browser = await engines[name].launch();
    try {
      for (const framework of [
        "vanilla",
        "react",
        "vue",
        "angular",
        "reagent",
        "reagent2",
      ]) {
        for (const [width, theme] of [
          [1440, "light"],
          [320, "dark"],
        ]) {
          const page = await browser.newPage({
            viewport: { width, height: 900 },
          });
          const errors = [];
          page.on("pageerror", (error) => errors.push(error.message));
          await page.goto(
            framework.startsWith("reagent")
              ? `${server.url}/examples/adapters/dist/${framework}-conformance/?code-editor=1`
              : `${server.url}/${directory}/index.html`,
          );
          await page.waitForFunction(() => window.startEditor);
          assert.equal(
            await page.evaluate(
              () =>
                document.querySelectorAll("style[data-meridian-monaco]").length,
            ),
            0,
          );
          await page.evaluate((theme) => {
            document.body.dataset.theme = theme;
          }, theme);
          const label = `${name}-${framework}-${width}`;
          await checkEditor(page, framework, label);
          if (framework === "vanilla") {
            await page.addScriptTag({
              path: require.resolve("axe-core/axe.min.js"),
            });
            const violations = await page.evaluate(async () =>
              (
                await axe.run(document, {
                  runOnly: {
                    type: "tag",
                    values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
                  },
                })
              ).violations.map(({ id, nodes }) => ({
                id,
                targets: nodes.map(({ target }) => target),
              })),
            );
            assert.deepEqual(violations, [], label);
          }
          assert.deepEqual(errors, [], label);
          await page.close();
        }
      }
    } finally {
      await browser.close();
    }
  });
  test(`${name}: a failed engine retains editable text`, async () => {
    const browser = await engines[name].launch();
    try {
      const page = await browser.newPage();
      await page.route(/\/editor-[\w-]+\.js$/, (route) => route.abort());
      await page.goto(`${server.url}/${directory}/index.html`);
      await page.waitForFunction(() => window.startEditor);
      await page.evaluate(() => startEditor("vanilla"));
      await expect(page.locator('[data-editor-state="error"]')).toBeVisible();
      await page
        .getByRole("textbox", { name: "Project code", exact: true })
        .fill("kept after failure");
      assert.equal(await page.evaluate(() => readCode()), "kept after failure");
      await page.evaluate(() => stopEditor());
      await expect(page.locator("#host")).toBeEmpty();
    } finally {
      await browser.close();
    }
  });
  test(`${name}: disposing during loading cannot resurrect the editor`, async () => {
    const browser = await engines[name].launch();
    try {
      const page = await browser.newPage();
      let held;
      let release;
      const waiting = new Promise((resolve) => {
        held = resolve;
      });
      await page.route(/\/editor-[\w-]+\.js$/, async (route) => {
        held();
        await new Promise((resolve) => {
          release = resolve;
        });
        await route.continue();
      });
      await page.goto(`${server.url}/${directory}/index.html`);
      await page.waitForFunction(() => window.startEditor);
      await page.evaluate(() => startEditor("vanilla"));
      await waiting;
      await page.evaluate(() => {
        window.detachedEditor = document.querySelector("[data-editor-state]");
        stopEditor();
      });
      release();
      await page.evaluate(() => editorReady);
      assert.equal(
        await page.evaluate(() => detachedEditor.childNodes.length),
        0,
      );
      await expect(page.locator("#host")).toBeEmpty();
    } finally {
      await browser.close();
    }
  });
}
