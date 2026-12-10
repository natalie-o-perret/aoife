import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { serve } from "../browser/server.mjs";

const entries = JSON.parse(await readFile("dist/catalogue.json", "utf8"));
const technologies = (
  process.env.TECHNOLOGY ?? "vanilla,react,reagent,vue,angular"
).split(",");
const engines = { chromium, firefox, webkit };
const server = await serve("dist", "/meridian/");
test.after(() => server.close());

// Each framework host owns the example state. Its DOM must match the Lustre app
// before and after a preset reaches it through the shared property event.
async function snapshot(page, entry, technology) {
  const started = Date.now();
  if (process.env.TRACE) console.error(`start ${technology} ${entry.id}`);
  const errors = [];
  const listener = (error) => errors.push(error.message);
  page.on("pageerror", listener);
  await page.goto(
    `${server.url}/meridian/preview.html?${new URLSearchParams({ component: entry.id, tech: technology })}`,
  );
  await page.waitForFunction(
    () =>
      document.documentElement.dataset.ready ||
      document.documentElement.dataset.error,
  );
  if (entry.id === "codeeditor")
    await page.waitForSelector('[data-code-editor][data-editor-state="ready"]');
  const result = await page.evaluate(async (values) => {
    // Tooltip popovers attach to whichever root owns interactions.
    const html = () => {
      const copy = document.getElementById("demo-root")?.cloneNode(true);
      for (const tooltip of copy?.querySelectorAll(".tooltip-popover") ?? [])
        tooltip.remove();
      // The chart engine animates its own drawing and stamps a timestamp id.
      for (const chart of copy?.querySelectorAll("[_echarts_instance_]") ??
        []) {
        chart.removeAttribute("_echarts_instance_");
        chart.replaceChildren();
      }
      // Monaco owns cursor DOM and runtime CSS variables, not the controlled config.
      for (const editor of copy?.querySelectorAll("[data-code-editor]") ?? []) {
        editor.replaceChildren();
        for (const name of [...editor.style])
          if (name.startsWith("--vscode-") || name.startsWith("--code-editor"))
            editor.style.removeProperty(name);
      }
      // Overlay placement is measured from live layout on its own schedule.
      for (const overlay of copy?.querySelectorAll('[style*="inset"]') ?? [])
        overlay.style.removeProperty("inset");
      return copy?.outerHTML;
    };
    // Reagent and Angular batch renders, and images change overlay sizes.
    const settled = async () => {
      // Off-screen lazy images never load, and Chromium never settles their decode.
      await Promise.all(
        [...document.images]
          .filter((image) => image.loading !== "lazy")
          .map((image) => image.decode().catch(() => {})),
      );
      for (let frame = 0; frame < 4; frame++)
        await new Promise(requestAnimationFrame);
      return html();
    };
    const root = document.getElementById("demo-root");
    const initial = await settled();
    root?.dispatchEvent(
      new CustomEvent("meridian-properties", { bubbles: true, detail: values }),
    );
    return {
      ready: document.documentElement.dataset.ready,
      technology: document.documentElement.dataset.technology,
      rendered: Boolean(root?.children.length),
      initial,
      configured: await settled(),
    };
  }, entry.examples.at(-1).values);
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
            const actual = await snapshot(page, entry, technology);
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
