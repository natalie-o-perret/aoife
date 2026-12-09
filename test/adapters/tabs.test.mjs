import assert from "node:assert/strict";
import test from "node:test";
import {
  classes,
  nextTab,
  selectedTab,
  tabId,
  panelId,
} from "@meridian-ui/core";

const items = [
  { value: "first" },
  { value: "disabled", disabled: true },
  { value: "second" },
];

test("shared tab navigation preserves disabled skipping, orientation and RTL", () => {
  assert.equal(nextTab(items, "first", "ArrowRight"), "second");
  assert.equal(nextTab(items, "second", "ArrowRight"), "first");
  assert.equal(
    nextTab(items, "first", "ArrowLeft", "horizontal", "rtl"),
    "second",
  );
  assert.equal(nextTab(items, "first", "ArrowDown", "vertical"), "second");
  assert.equal(nextTab(items, "first", "ArrowDown"), null);
  assert.equal(nextTab(items, "first", "End"), "second");
  assert.equal(nextTab(items, "second", "Home"), "first");
  assert.equal(nextTab([], "first", "Home"), null);
  assert.equal(
    nextTab([{ value: "x", disabled: true }], "x", "ArrowRight"),
    null,
  );
  assert.equal(selectedTab(items, "missing"), "first");
  assert.equal(selectedTab(items, "disabled"), "first");
  assert.equal(selectedTab([], "missing"), "");
});

test("shared identifiers and class names keep caller values intact", () => {
  assert.equal(tabId("tabs", "a b/λ"), "tabs-tab-a%20b%2F%CE%BB");
  assert.equal(panelId("tabs", "second"), "tabs-panel-second");
  assert.equal(classes("button", "custom"), "button custom");
  assert.equal(classes("button"), "button");
});
