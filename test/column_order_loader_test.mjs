import assert from "node:assert/strict";
import test from "node:test";
import { setupColumnOrder } from "../src/aoife/column_order_loader_ffi.mjs";

function root(marker) {
  const state = { listeners: 0, errors: [] };
  const listen = () => state.listeners++;
  return {
    state,
    matches: (selector) => marker && selector.includes("aoife-column-order"),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: listen,
    ownerDocument: {
      addEventListener: listen,
      defaultView: { console: { error: (...args) => state.errors.push(args) } },
    },
  };
}

test("column dragging stays lazy until a table opts in", () => {
  const element = root(false);
  const controller = new AbortController();
  assert.equal(setupColumnOrder(element, controller.signal)(), undefined);
  assert.equal(element.state.listeners, 0);
  controller.abort();
});

test("a delayed column module cannot attach after disposal or attach twice", async () => {
  const disposed = root(true);
  const first = new AbortController();
  const pending = setupColumnOrder(disposed, first.signal)();
  first.abort();
  await pending;
  assert.equal(disposed.state.listeners, 0);
  assert.deepEqual(disposed.state.errors, []);
  const active = root(true);
  const second = new AbortController();
  const sync = setupColumnOrder(active, second.signal);
  await sync();
  assert.ok(active.state.listeners > 0);
  const count = active.state.listeners;
  await sync();
  assert.equal(active.state.listeners, count);
  assert.deepEqual(active.state.errors, []);
  second.abort();
});
