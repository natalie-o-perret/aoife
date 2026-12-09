import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";
import { chromium, firefox, webkit } from "playwright";

const bundle = await build({
  entryPoints: ["test/adapters/view-fixture.mjs"],
  bundle: true,
  write: false,
  format: "iife",
});

const engines = { chromium, firefox, webkit };
for (const name of (process.env.BROWSER ?? "chromium,firefox,webkit").split(
  ",",
)) {
  const engine = engines[name];
  assert.ok(engine, `Unknown browser: ${name}`);
  test(`${name}: canonical trees retain inputs, decode events and dispose`, async () => {
    const browser = await engine.launch({ headless: true });
    try {
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.setContent('<main id="host" class="meridian-ui"></main>');
      await page.addScriptTag({ content: bundle.outputFiles[0].text });
      await page.evaluate(() => {
        const { mountView, list, node, text, properties, primary, keyed } =
          meridian;
        window.messages = [];
        window.tree = (count, order = ["a", "b"]) =>
          node("section", {}, [
            primary(
              properties({ onClick: () => count + 1 }),
              list([text(`Count ${count}`)]),
            ),
            node("input", { value: "editable", "aria-label": "Name" }),
            keyed.element(
              "ul",
              list([]),
              list(order.map((id) => [id, node("li", { id }, [text(id)])])),
            ),
          ]);
        window.view = mountView(
          document.getElementById("host"),
          tree(0),
          (message) => {
            messages.push(message);
            view.update(tree(message));
          },
        );
        window.original = document.getElementById("a");
      });
      await page.getByRole("button").click();
      assert.equal(await page.getByRole("button").textContent(), "Count 1");
      await page.getByRole("textbox").fill("keep this");
      await page.evaluate(() => view.update(tree(2, ["b", "a"])));
      assert.equal(await page.getByRole("textbox").inputValue(), "keep this");
      assert.equal(
        await page
          .getByRole("textbox")
          .evaluate((input) => input === document.activeElement),
        true,
      );
      assert.equal(
        await page.evaluate(() => original === document.getElementById("a")),
        true,
      );
      await page.getByRole("button").click();
      assert.deepEqual(await page.evaluate(() => messages), [1, 3]);
      assert.equal(
        await page.evaluate(() => {
          try {
            meridian.mountView(
              document.getElementById("host"),
              tree(0),
              () => {},
            );
          } catch {
            return true;
          }
          return false;
        }),
        true,
      );
      await page.evaluate(() => {
        window.oldButton = document.querySelector("button");
        view.dispose();
        view.dispose();
        oldButton.click();
        view.update(tree(99));
      });
      assert.equal(await page.locator("#host").innerHTML(), "");
      assert.deepEqual(await page.evaluate(() => messages), [1, 3]);
      await page.evaluate(() => {
        view = meridian.mountView(
          document.getElementById("host"),
          tree(7),
          () => {},
        );
      });
      assert.equal(await page.getByRole("button").textContent(), "Count 7");
      await page.evaluate(() => view.dispose());
      await page.evaluate(() => {
        const { node, mountView } = meridian;
        const host = document.getElementById("host");
        host.classList.remove("meridian-ui");
        const tree = node(
          "section",
          {
            className: "meridian-ui",
            "onMeridian-viewport": (event) => event.detail,
          },
          [
            node("div", {
              "data-meridian-virtual": "true",
              style: "height: 100px; overflow: auto",
            }),
          ],
        );
        window.viewports = 0;
        const mounted = mountView(host, tree, () => {
          viewports++;
          mounted.update(tree);
        });
        window.virtualView = mounted;
      });
      assert.equal(await page.evaluate(() => viewports), 1);
      await page.evaluate(() => virtualView.dispose());
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
}
