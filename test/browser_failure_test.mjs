import assert from "node:assert/strict";
import test from "node:test";
import { reportFailure } from "./browser/failure.mjs";

test("failed screenshots cannot hide the original browser failure", async (t) => {
  const logged = [];
  t.mock.method(console, "error", (...args) => logged.push(args));
  const original = new Error("Preview stopped responding");
  let settings;
  const page = {
    screenshot: async (options) => {
      settings = options;
      throw new Error("Screenshot could not load fonts");
    },
  };
  await assert.doesNotReject(reportFailure(page, "failure.png", original));
  assert.equal(logged[0][0], original);
  assert.equal(settings.timeout, 5000);
  assert.equal(settings.animations, "disabled");
  assert.equal(settings.fullPage, true);
  assert.match(logged[1][0], /Screenshot/);
});

test(
  "an unresponsive screenshot cannot keep the failure reporter pending",
  { timeout: 1000 },
  async (t) => {
    t.mock.timers.enable({ apis: ["setTimeout"] });
    const logged = [];
    t.mock.method(console, "error", (...args) => logged.push(args));
    const original = new Error("Preview stopped responding");
    const page = { screenshot: () => new Promise(() => {}) };
    const reporting = reportFailure(page, "failure.png", original);
    t.mock.timers.tick(5000);
    await reporting;
    assert.equal(logged[0][0], original);
    assert.match(logged[1][0], /Screenshot/);
  },
);
