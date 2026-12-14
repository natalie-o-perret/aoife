import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { expect } from "playwright/test";
import { serve } from "./server.mjs";

const server = await serve();
test.after(() => server.close());

async function fixture(page) {
  await page.route("**/column-fixture", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><link rel="stylesheet" href="/priv/aoife.css"><style>th{width:160px;height:50px}table{width:480px}</style><div class="aoife"><section id="one" data-aoife-column-order="true"><div class="aoife-table-scroll"><table><thead><tr><th data-column-id="a"><button>A</button></th><th data-column-id="b">B</th><th data-column-id="c">C</th></tr></thead><tbody><tr><td>A</td><td>B</td><td>C</td></tr></tbody></table></div></section><section id="two" data-aoife-column-order="true"><table><thead><tr><th data-column-id="x">X</th><th data-column-id="y">Y</th></tr></thead></table></section></div>`,
    }),
  );
  await page.goto(`${server.url}/column-fixture`);
  await page.evaluate(async () => {
    const { setupColumnOrder } =
      await import("/src/aoife/column_order_ffi.mjs");
    window.moves = [];
    window.sorts = 0;
    const root = document.querySelector(".aoife");
    root.addEventListener("aoife-column-reorder", (event) =>
      window.moves.push({ ...event.detail, table: event.target.id }),
    );
    root
      .querySelector("button")
      .addEventListener("click", () => window.sorts++);
    const controller = new AbortController();
    window.syncColumns = setupColumnOrder(root, controller.signal);
    window.abortColumns = () => controller.abort();
    window.syncColumns();
  });
}

for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  test(`${name}: header dragging, cancellation, ownership and keyboard cleanup`, async () => {
    const browser = await { chromium, firefox, webkit }[name].launch();
    try {
      const page = await browser.newPage();
      await fixture(page);
      const a = page.locator('#one [data-column-id="a"]');
      const b = page.locator('#one [data-column-id="b"]');
      assert.equal(
        await a
          .getByRole("button")
          .evaluate((node) => getComputedStyle(node).cursor),
        "pointer",
        "sortable headers keep their normal cursor at rest",
      );
      await a.getByRole("button").dragTo(b);
      assert.deepEqual(await page.evaluate(() => moves), [
        { id: "a", position: 1, table: "one" },
      ]);
      assert.equal(await page.evaluate(() => sorts), 0);
      await a.getByRole("button").click();
      assert.equal(
        await page.evaluate(() => sorts),
        1,
        "normal sorting clicks still work",
      );
      await a.dragTo(page.locator('#two [data-column-id="x"]'));
      assert.equal(
        await page.evaluate(() => moves.length),
        1,
        "no cross-table drops",
      );
      const bounds = await a.boundingBox();
      await page.mouse.move(
        bounds.x + bounds.width / 2,
        bounds.y + bounds.height / 2,
      );
      await page.mouse.down();
      await page.mouse.move(
        bounds.x + bounds.width + 20,
        bounds.y + bounds.height / 2,
        { steps: 4 },
      );
      await expect(a).toHaveAttribute("data-column-dragging", "true");
      assert.deepEqual(
        await page
          .locator("#one [data-column-dragging]")
          .evaluateAll((cells) =>
            cells.map((cell) => [cell.tagName, getComputedStyle(cell).opacity]),
          ),
        [
          ["TH", "0.5"],
          ["TD", "0.5"],
        ],
        "the whole dragged column uses the list drag translucency",
      );
      assert.equal(
        await a.evaluate((node) => getComputedStyle(node).cursor),
        "grabbing",
      );
      await page.keyboard.press("Escape");
      await page.mouse.up();
      await expect(
        page.locator("[data-column-dragging], [data-column-drop]"),
      ).toHaveCount(0);
      assert.equal(
        await page.evaluate(() => moves.length),
        1,
        "Escape cancels the drop",
      );
      const key = a.getByRole("button");
      await key.press("Alt+Shift+ArrowRight");
      assert.equal(await page.evaluate(() => moves.length), 2);
      await page.locator(".aoife").evaluate((root) => (root.dir = "rtl"));
      await key.press("Alt+Shift+ArrowLeft");
      assert.equal(
        await page.evaluate(() => moves.length),
        3,
        "logical movement follows RTL",
      );
      await page.evaluate(() => {
        document
          .querySelector("#one")
          .addEventListener("aoife-column-reorder", (event) => {
            const row = document.querySelector("#one thead tr");
            const cells = [...row.cells];
            const source = cells.find(
              (cell) => cell.dataset.columnId === event.detail.id,
            );
            const rest = cells.filter((cell) => cell !== source);
            row.insertBefore(source, rest[event.detail.position] ?? null);
            syncColumns();
          });
      });
      await key.press("Alt+Shift+ArrowLeft");
      await expect(key).toBeFocused();
      await expect(page.locator("#one thead th").nth(1)).toHaveAttribute(
        "data-column-id",
        "a",
      );
      await page.evaluate(() => abortColumns());
      await expect(key).not.toHaveAttribute("aria-keyshortcuts", /.+/);
      await key.press("Alt+Shift+ArrowLeft");
      assert.equal(
        await page.evaluate(() => moves.length),
        4,
        "disposed controls do not reorder",
      );
      await expect(b).not.toHaveAttribute("tabindex", /.+/);
    } finally {
      await browser.close();
    }
  });
}

if (
  !process.env.BROWSER ||
  process.env.BROWSER.split(",").includes("chromium")
) {
  test("chromium: touch dragging reorders without sorting", async () => {
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ hasTouch: true });
      await fixture(page);
      const a = await page
        .locator('#one [data-column-id="a"] button')
        .boundingBox();
      const c = await page.locator('#one [data-column-id="c"]').boundingBox();
      const session = await page.context().newCDPSession(page);
      const point = (bounds) => [
        {
          x: bounds.x + bounds.width / 2,
          y: bounds.y + bounds.height / 2,
          id: 1,
        },
      ];
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: point(a),
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: point(c),
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await expect
        .poll(() => page.evaluate(() => moves))
        .toEqual([{ id: "a", position: 2, table: "one" }]);
      assert.equal(await page.evaluate(() => sorts), 0);
    } finally {
      await browser.close();
    }
  });
}
