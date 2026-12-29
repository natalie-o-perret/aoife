import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { serve } from "../browser/server.mjs";
import { captureSnapshot } from "./technology-snapshot.mjs";
import { technologyScrollbars } from "./technology-scrollbars.mjs";

const entries = JSON.parse(await readFile("dist/catalogue.json", "utf8"));
const technologies = (
  process.env.TECHNOLOGY ?? "vanilla,react,reagent,vue,angular"
).split(",");
const engines = { chromium, firefox, webkit };
const server = await serve("dist", "/aoife/");
test.after(() => server.close());

// Each framework host owns the example state. Its DOM must match the Lustre app
// before and after a preset reaches it through the shared property event.
async function snapshot(page, entry, technology, expected) {
  const started = Date.now();
  if (process.env.TRACE) console.error(`start ${technology} ${entry.id}`);
  const errors = [];
  const listener = (error) => errors.push(error.message);
  page.on("pageerror", listener);
  await page.goto(
    `${server.url}/aoife/preview.html?${new URLSearchParams({ component: entry.id, tech: technology })}`,
  );
  await page.waitForFunction(
    () =>
      document.documentElement.dataset.ready ||
      document.documentElement.dataset.error,
  );
  if (entry.id === "codeeditor")
    await page.waitForSelector('[data-code-editor][data-editor-state="ready"]');
  const initial = await captureSnapshot(page, entry.id);
  await page.evaluate((values) => {
    document
      .getElementById("demo-root")
      ?.dispatchEvent(
        new CustomEvent("aoife-properties", { bubbles: true, detail: values }),
      );
  }, entry.examples.at(-1).values);
  let configured;
  if (expected !== undefined)
    await expect
      .poll(async () => {
        configured = await captureSnapshot(page, entry.id);
        return difference(configured.html, expected);
      })
      .toBeUndefined();
  else configured = await captureSnapshot(page, entry.id);
  const { html, ...result } = configured;
  result.initial = initial.html;
  result.configured = html;
  page.off("pageerror", listener);
  if (process.env.TRACE)
    console.error(`done ${technology} ${entry.id} ${Date.now() - started}ms`);
  assert.deepEqual(errors, [], `${technology} ${entry.id}`);
  return result;
}

// Report only the first mismatch, since whole example trees are long.
function difference(actual, expected) {
  if (actual === expected) return undefined;
  if (typeof actual !== "string" || typeof expected !== "string")
    return { actual, expected };
  let index = 0;
  while (actual[index] === expected[index]) index++;
  const near = (value) => value.slice(Math.max(0, index - 60), index + 60);
  return { actual: near(actual), expected: near(expected) };
}

for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  assert.ok(engines[name], `Unknown browser: ${name}`);
  test(`${name}: configured snapshots await framework commits`, async () => {
    const browser = await engines[name].launch();
    try {
      const page = await browser.newPage({ reducedMotion: "reduce" });
      const entry = entries.find((entry) => entry.id === "scrolltop");
      const lustre = await snapshot(page, entry, "lustre");
      await page.addInitScript(() => {
        document.addEventListener(
          "aoife-properties",
          (event) => {
            event.stopImmediatePropagation();
            let frames = 0;
            const commit = () => {
              if (++frames < 8) requestAnimationFrame(commit);
              else
                event.target.dispatchEvent(
                  new CustomEvent("aoife-properties", {
                    bubbles: true,
                    detail: event.detail,
                  }),
                );
            };
            requestAnimationFrame(commit);
          },
          { capture: true, once: true },
        );
      });
      const actual = await snapshot(page, entry, "reagent", lustre.configured);
      assert.equal(difference(actual.configured, lustre.configured), undefined);
    } finally {
      await browser.close();
    }
  });
  test(`${name}: framework scrollbars include nested layout roots`, async () => {
    const browser = await engines[name].launch();
    try {
      const page = await browser.newPage({ reducedMotion: "reduce" });
      for (const technology of ["lustre", ...technologies])
        await technologyScrollbars(
          page,
          server.url,
          technology,
          name === "firefox",
        );
    } finally {
      await browser.close();
    }
  });
  test(`${name}: snapshots await lazy icon metadata`, async () => {
    const browser = await engines[name].launch();
    try {
      const page = await browser.newPage({ reducedMotion: "reduce" });
      await page.route("**/icon-packs/emoji.txt", async (route) => {
        const response = await route.fetch();
        // Model the slow response that outlives the old four-frame assumption.
        await new Promise((resolve) => setTimeout(resolve, 300));
        await route.fulfill({ response });
      });
      await page.goto(
        `${server.url}/aoife/preview.html?component=icons&tech=lustre`,
      );
      await page.waitForFunction(() => document.documentElement.dataset.ready);
      await page.evaluate(() => {
        const root = document.getElementById("demo-root");
        root.dispatchEvent(
          new CustomEvent("aoife-properties", {
            bubbles: true,
            detail: { pack: "emoji", query: "flag" },
          }),
        );
      });
      const result = await captureSnapshot(page, "icons");
      assert.match(result.html, /matches, [1-9]\d* icons in the pack/);
    } finally {
      await browser.close();
    }
  });
  test(`${name}: every catalogue example runs in every framework host`, async () => {
    const browser = await engines[name].launch({ headless: true });
    try {
      const pending = [...entries];
      // A few independent pages keep 630 page loads per engine practical.
      const worker = async () => {
        const page = await browser.newPage({ reducedMotion: "reduce" });
        for (let entry; (entry = pending.shift());) {
          const lustre = await snapshot(page, entry, "lustre");
          assert.ok(lustre.rendered, entry.id);
          for (const technology of technologies) {
            const actual = await snapshot(
              page,
              entry,
              technology,
              lustre.configured,
            );
            for (const key of Object.keys(lustre))
              assert.equal(
                difference(
                  actual[key],
                  key === "technology" ? technology : lustre[key],
                ),
                undefined,
                `${technology} ${entry.id} ${key}`,
              );
          }
        }
      };
      await Promise.all(Array.from({ length: 4 }, worker));
    } finally {
      await browser.close();
    }
  });
}
