import assert from "node:assert/strict";
import test from "node:test";
import { openPreview, previewFrame } from "./site/preview-navigation.mjs";

test("reopening a component waits for routing before reading its ready iframe", async () => {
  const steps = [];
  const frame = {};
  const page = {
    evaluate: async (_, id) => {
      assert.equal(id, "button");
      steps.push("route requested");
    },
    waitForURL: async (route, options) => {
      assert.ok(
        route.test("http://localhost/aoife/#/lustre/components/button"),
      );
      assert.ok(!route.test("http://localhost/aoife/#/components/button"));
      assert.equal(options.timeout, 5000);
      steps.push("route normalised");
    },
    locator: (selector) => {
      assert.equal(
        steps.at(-1),
        "route normalised",
        "the old iframe can still carry the same ready flag",
      );
      assert.equal(selector, 'iframe[data-ready="button"]');
      return {
        waitFor: async () => steps.push("new iframe ready"),
      };
    },
    frame: ({ url }) => {
      assert.equal(steps.at(-1), "new iframe ready");
      assert.ok(
        url.test("http://localhost/aoife/preview.html?component=button"),
      );
      return frame;
    },
  };
  assert.equal(await openPreview(page, "button"), frame);
  assert.deepEqual(steps, [
    "route requested",
    "route normalised",
    "new iframe ready",
  ]);
});

test("a missing preview frame fails immediately", () => {
  assert.throws(() => previewFrame({ frame: () => null }), /not attached/);
});
