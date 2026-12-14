import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { serve } from "./server.mjs";

const server = await serve();
test.after(() => server.close());
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  test(`${name}: chosen frozen columns follow RTL, resize and disposal`, async () => {
    const browser = await { chromium, firefox, webkit }[name].launch();
    try {
      for (const dir of ["ltr", "rtl"]) {
        const page = await browser.newPage({
          viewport: { width: 400, height: 600 },
        });
        await page.route("**/frozen-fixture", (route) =>
          route.fulfill({
            contentType: "text/html",
            body: `<!doctype html><link rel="stylesheet" href="/priv/aoife.css"><style>.aoife-table-scroll{width:350px}table{width:1000px;table-layout:fixed}th,td{height:50px}th:first-child{width:40px}</style><div class="aoife" dir="${dir}"><section data-aoife-frozen-columns='{"start":["a"],"end":["c"]}'><div class="aoife-table-scroll"><table><thead><tr><th>Select</th><th data-column-id="a">A</th><th data-column-id="b">B</th><th data-column-id="c">C</th></tr></thead><tbody><tr><td>Check</td><td>A</td><td>B</td><td>C</td></tr></tbody></table></div></section></div>`,
          }),
        );
        await page.goto(`${server.url}/frozen-fixture`);
        await page.evaluate(async () => {
          const { setupColumnOrder } =
            await import("/src/aoife/column_order_ffi.mjs");
          const controller = new AbortController();
          window.syncFrozen = setupColumnOrder(
            document.querySelector(".aoife"),
            controller.signal,
          );
          window.abortFrozen = () => controller.abort();
          window.columnMoves = [];
          document.querySelector("section").dataset.aoifeColumnOrder = "true";
          document
            .querySelector("section")
            .addEventListener("aoife-column-reorder", (event) =>
              columnMoves.push(event.detail),
            );
          syncFrozen();
        });
        const a = page.locator('[data-column-id="a"]');
        const c = page.locator('[data-column-id="c"]');
        await expect(a).toHaveAttribute("data-column-frozen", "start");
        await expect(c).toHaveAttribute("data-column-frozen", "end");
        await a.dragTo(c);
        await a.press(
          dir === "rtl" ? "Alt+Shift+ArrowLeft" : "Alt+Shift+ArrowRight",
        );
        assert.deepEqual(
          await page.evaluate(() => columnMoves),
          [],
          "reordering cannot cross frozen groups",
        );
        assert.equal(
          await page.locator("tbody [data-column-frozen]").count(),
          3,
        );
        const before = await Promise.all([a.boundingBox(), c.boundingBox()]);
        await page
          .locator(".aoife-table-scroll")
          .evaluate(
            (node, dir) => (node.scrollLeft = dir === "rtl" ? -150 : 150),
            dir,
          );
        const after = await Promise.all([a.boundingBox(), c.boundingBox()]);
        for (let i = 0; i < before.length; i++)
          assert.ok(
            Math.abs(before[i].x - after[i].x) < 1,
            `${dir} frozen edge stays fixed`,
          );
        await page
          .locator("th:first-child")
          .evaluate((node) => (node.style.width = "70px"));
        await expect
          .poll(() =>
            a.evaluate((node) =>
              parseFloat(node.style.getPropertyValue("--aoife-frozen-offset")),
            ),
          )
          .toBeGreaterThan(60);
        await page.locator("section").evaluate(
          (node) =>
            (node.dataset.aoifeFrozenColumns = JSON.stringify({
              start: ["a", "b"],
              end: ["c"],
            })),
        );
        await page.evaluate(() => syncFrozen());
        const b = page.locator('[data-column-id="b"]');
        await expect(b).toHaveAttribute("data-column-frozen", "start");
        assert.ok(
          (await b.evaluate((node) =>
            parseFloat(node.style.getPropertyValue("--aoife-frozen-offset")),
          )) > 70,
        );
        await page
          .locator("section")
          .evaluate((node) =>
            node.removeAttribute("data-aoife-frozen-columns"),
          );
        await page.evaluate(() => syncFrozen());
        await expect(page.locator("[data-column-frozen]")).toHaveCount(0);
        await page
          .locator("section")
          .evaluate(
            (node) =>
              (node.dataset.aoifeFrozenColumns = '{"start":["a"],"end":[]}'),
          );
        await page.evaluate(() => {
          syncFrozen();
          abortFrozen();
        });
        await expect(page.locator("[data-column-frozen]")).toHaveCount(0);
        await page.close();
      }
    } finally {
      await browser.close();
    }
  });
}
