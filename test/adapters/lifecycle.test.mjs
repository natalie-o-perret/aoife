import assert from "node:assert/strict";
import test from "node:test";
import { syncDialog, observeTheme } from "@meridian-ui/core";

test("dialog synchronisation is controlled, idempotent and safe before attachment", () => {
  let opened = 0,
    closed = 0;
  const element = {
    isConnected: false,
    open: false,
    showModal() {
      opened++;
      this.open = true;
    },
    close() {
      closed++;
      this.open = false;
    },
  };
  syncDialog(element, true);
  assert.equal(opened, 0);
  element.isConnected = true;
  syncDialog(element, true);
  syncDialog(element, true);
  assert.equal(opened, 1);
  syncDialog(element, false);
  syncDialog(element, false);
  assert.equal(closed, 1);
});

test("system theme subscriptions use the existing core and dispose cleanly", (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "matchMedia");
  t.after(() =>
    previous
      ? Object.defineProperty(globalThis, "matchMedia", previous)
      : delete globalThis.matchMedia,
  );
  const listeners = new Set(),
    received = [];
  const media = {
    matches: true,
    addEventListener: (_, fn) => listeners.add(fn),
    removeEventListener: (_, fn) => listeners.delete(fn),
  };
  Object.defineProperty(globalThis, "matchMedia", {
    configurable: true,
    value: () => media,
  });
  const dispose = observeTheme((theme) => received.push(theme));
  assert.deepEqual(received, ["dark"]);
  for (const listener of listeners) listener({ matches: false });
  assert.deepEqual(received, ["dark", "light"]);
  dispose();
  assert.equal(listeners.size, 0);
  delete globalThis.matchMedia;
  const stop = observeTheme((theme) => received.push(theme));
  assert.equal(received.at(-1), "light");
  stop();
});
