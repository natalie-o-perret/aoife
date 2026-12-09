import assert from "node:assert/strict";
import test from "node:test";
import { renderToString } from "@vue/server-renderer";
import { createSSRApp, h } from "vue";
import { Dialog, Tabs } from "../dist/index.js";

const render = (component, props = {}, children) =>
  renderToString(createSSRApp({ render: () => h(component, props, children) }));

test("SSR leaves a labelled native dialog mounted and closed", async () => {
  const html = await render(
    Dialog,
    { id: "dialog", title: "Example dialog", open: true },
    () => h("input", { name: "draft", value: "kept" }),
  );
  assert.match(html, /<dialog[^>]+aria-labelledby="dialog-title"/);
  assert.doesNotMatch(html, /<dialog[^>]+ open/);
  assert.match(html, /<h2 id="dialog-title">Example dialog<\/h2>/);
  assert.match(html, /aria-label="Close Example dialog"/);
  assert.match(html, /name="draft" value="kept"/);
});

test("SSR tabs use core selection and IDs, retain hidden panels and disable tabs", async () => {
  const html = await render(Tabs, {
    id: "tabs",
    label: "Example tabs",
    value: "disabled",
    items: [
      {
        value: "a/b",
        label: "First",
        panel: () => h("input", { value: "draft" }),
      },
      {
        value: "disabled",
        label: "Disabled",
        disabled: true,
        panel: "Unavailable",
      },
      { value: "second", label: "Second", panel: "Second panel" },
    ],
  });
  assert.match(
    html,
    /id="tabs-tab-a%2Fb"[^>]+aria-selected="true"[^>]+tabindex="0"/,
  );
  assert.match(html, /id="tabs-tab-disabled"[^>]+disabled/);
  assert.match(html, /id="tabs-panel-second"[^>]+hidden/);
  assert.match(html, /aria-label="Example tabs"/);
  assert.match(html, /value="draft"/);
  assert.equal((html.match(/role="tabpanel"/g) ?? []).length, 3);
});
