import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { Dialog, Tabs } from "@meridian-ui/react";

test("controlled dialogs and rich tab panels are SSR-safe", () => {
  const dialog = renderToString(
    h(
      Dialog,
      {
        id: "dialog",
        title: "Example",
        open: true,
        onOpenChange() {},
      },
      h("p", null, "Dialog body"),
    ),
  );
  assert.ok(dialog.includes('aria-labelledby="dialog-title"'));
  assert.ok(dialog.includes('aria-label="Close Example"'));
  assert.ok(!dialog.includes(" open="));
  assert.ok(dialog.includes('style="inset:0;margin:auto"'));
  const tabs = renderToString(
    h(Tabs, {
      id: "tabs",
      label: "Tabs",
      value: "missing",
      onValueChange() {},
      items: [
        {
          value: "disabled",
          label: "Disabled",
          disabled: true,
          panel: "Disabled panel",
        },
        {
          value: "a b",
          label: h("strong", null, "First"),
          panel: h("p", null, "First panel"),
        },
      ],
    }),
  );
  assert.ok(tabs.includes('id="tabs-tab-a%20b"'));
  assert.ok(tabs.includes("<strong>First</strong>"));
  assert.ok(tabs.includes("<p>First panel</p>"));
  assert.equal((tabs.match(/aria-selected="true"/g) || []).length, 1);
});

test("all-disabled tabs have no selected tab or visible panel", () => {
  const html = renderToString(
    h(Tabs, {
      id: "none",
      label: "None",
      value: "",
      onValueChange() {},
      items: [{ value: "", label: "Empty", panel: "Hidden", disabled: true }],
    }),
  );
  assert.ok(!html.includes('aria-selected="true"'));
  assert.ok(html.includes('hidden=""'));
});
