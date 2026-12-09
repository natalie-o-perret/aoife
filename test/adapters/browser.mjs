import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright";
import { serve } from "../browser/server.mjs";
import { checkScenario } from "./scenario.mjs";

const engines = { chromium, firefox, webkit };
const browsers = (process.env.BROWSER ?? "chromium,firefox,webkit").split(",");
const available = ["vanilla", "react", "vue", "angular", "reagent", "reagent2"];
const adapters = (process.env.ADAPTER ?? available.join(",")).split(",");
assert.ok(
  browsers.every((name) => Object.hasOwn(engines, name)),
  "unknown browser",
);
assert.ok(
  adapters.every((name) => available.includes(name)),
  "unknown adapter",
);
const scenarios = [
  { width: 1440, height: 1000, theme: "light", direction: "ltr", touch: false },
  { width: 320, height: 900, theme: "dark", direction: "rtl", touch: false },
  { width: 390, height: 844, theme: "light", direction: "ltr", touch: true },
  { width: 844, height: 390, theme: "dark", direction: "ltr", touch: true },
];
await mkdir("test-results/adapters", { recursive: true });
const server = await serve("examples/adapters/dist");
try {
  for (const name of browsers) {
    const browser = await engines[name].launch();
    try {
      for (const adapter of adapters)
        for (const scenario of scenarios)
          await checkScenario(browser, name, adapter, scenario, server.url);
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
