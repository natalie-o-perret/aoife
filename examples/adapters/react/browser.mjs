import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, extname, sep } from "node:path";
import { chromium } from "playwright";
import { interactions } from "./interactions.mjs";
import { benchmark } from "./benchmark.mjs";

const root = resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const framework = process.env.FRAMEWORK || "react";
assert.ok(["react", "reagent"].includes(framework));
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
};
const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const path = resolve(
    root,
    `.${pathname.endsWith("/") ? `${pathname}index.html` : pathname}`,
  );
  try {
    if (!path.startsWith(root + sep)) throw new Error("Outside example");
    response.setHeader(
      "content-type",
      mime[extname(path)] || "application/octet-stream",
    );
    response.end(await readFile(path));
  } catch {
    response.statusCode = 404;
    response.end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
    headless: true,
  });
  const viewport = {
    width: Number(process.env.WIDTH || 1440),
    height: Number(process.env.HEIGHT || 900),
  };
  const mobile = process.env.MOBILE === "1";
  const page = await browser.newPage({
    viewport,
    reducedMotion: "reduce",
    isMobile: mobile,
    hasTouch: mobile,
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const url = `http://127.0.0.1:${server.address().port}/examples/adapters/${framework}/`;
  await page.goto(url);
  await page.getByRole("button", { name: "Toggle theme" }).waitFor();
  await interactions(page, mobile);
  await page.reload();
  await page.getByRole("button", { name: "Toggle theme" }).waitFor();
  const timings = await benchmark(page);
  assert.deepEqual(errors, []);
  const environment = await page.evaluate(() => ({
    userAgent: navigator.userAgent,
    cores: navigator.hardwareConcurrency,
    scale: devicePixelRatio,
    zoom: getComputedStyle(document.documentElement).zoom,
  }));
  const result = {
    framework,
    reagentVersion: process.env.REAGENT_VERSION,
    browser: await browser.version(),
    viewport,
    mobile,
    motion: "reduce",
    cache: "page reloaded before cold sample",
    environment,
    ...timings,
  };
  const filename = `benchmark-${process.env.REAGENT_VERSION || framework}-${viewport.width}x${viewport.height}.json`;
  await writeFile(
    resolve(root, `examples/adapters/${framework}/dist/${filename}`),
    JSON.stringify(result, null, 2),
  );
  console.log(
    JSON.stringify(
      { framework, viewport, mobile, summary: timings.summary },
      null,
      2,
    ),
  );
} finally {
  await browser?.close();
  await new Promise((done) => server.close(done));
}
