import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const server = createServer(async (request, response) => {
  try {
    if (request.url === "/") {
      response.setHeader("content-type", "text/html");
      response.end(
        '<!doctype html><html lang="en"><title>Reagent controls</title><link rel="icon" href="data:,"><div id="app"></div><script src="/adapters/reagent/dist/browser/main.js"></script></html>',
      );
      return;
    }
    const path = resolve(
      root,
      `.${new URL(request.url, "http://local").pathname}`,
    );
    if (!path.startsWith(root + sep)) throw new Error("Outside fixture");
    response.setHeader(
      "content-type",
      extname(path) === ".js" ? "text/javascript" : "text/plain",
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
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const text = page.getByLabel("Text", { exact: true });
  await text.waitFor();
  await text.focus();
  await text.press("Home");
  await text.press("ArrowRight");
  await text.pressSequentially("XYZ");
  assert.equal(await text.inputValue(), "aXYZbcd");
  assert.equal(await text.evaluate((node) => node.selectionStart), 4);
  await page.getByLabel("Notes", { exact: true }).fill("Edited");
  await page.getByLabel("Choice", { exact: true }).selectOption("b");
  await page.getByLabel("Checked", { exact: true }).check();
  await page.waitForFunction(
    () =>
      document.getElementById("model").textContent === "aXYZbcd|Edited|b|true",
  );
  assert.deepEqual(
    await page.evaluate(() =>
      Object.fromEntries(
        Object.entries(window.controlRefs).map(([name, node]) => [
          name,
          node?.tagName,
        ]),
      ),
    ),
    { input: "INPUT", textarea: "TEXTAREA", select: "SELECT" },
  );
  assert.deepEqual(errors, []);
  console.log(
    "Reagent controlled editing, selection, select, checkbox, refs and events passed",
  );
} finally {
  await browser?.close();
  await new Promise((done) => server.close(done));
}
