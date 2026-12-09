import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { h } from "vue";
import { renderToString as renderVue } from "@vue/server-renderer";
import "@angular/compiler";
import * as Angular from "@meridian-ui/angular";
import * as React from "@meridian-ui/react";
import * as Vue from "@meridian-ui/vue";
import { nextTab } from "@meridian-ui/core";
import { mount } from "@meridian-ui/core/legacy";
import { mountView } from "@meridian-ui/core/view";
import { mountCodeEditor } from "@meridian-ui/core/code-editor";
import { list, properties, text } from "@meridian-ui/core/data";
import { primary } from "@meridian-ui/core/components/button";
import { to_string } from "@meridian-ui/core/runtime/lustre/lustre/element.mjs";

assert.equal(typeof mount, "function");
assert.equal(typeof mountView, "function");
assert.equal(typeof mountCodeEditor, "function");
const require = createRequire(import.meta.url);
assert.equal(
  require("@meridian-ui/react").Button,
  React.Button,
  "Reagent's Node tests can use native ESM require",
);
assert.match(
  renderToString(createElement(React.CodeEditor, { value: "draft" })),
  /meridian-code-editor/,
);
assert.match(
  await renderVue(h(Vue.CodeEditor, { modelValue: "draft" })),
  /meridian-code-editor/,
);
const tree = primary(properties({}), list([text("Shared")]));
assert.match(to_string(tree), /primary-button/);
assert.match(to_string(tree), />Shared<\/button>/);
assert.equal(
  renderToString(createElement(React.View, { tree, onMessage() {} })),
  "<div></div>",
);
assert.equal(await renderVue(h(Vue.View, { tree })), "<div></div>");
assert.equal(
  nextTab([{ value: "one" }, { value: "two" }], "one", "ArrowRight"),
  "two",
);
const css = await readFile(
  new URL(import.meta.resolve("@meridian-ui/core/styles.css")),
  "utf8",
);
assert.ok(css.includes(".meridian-ui"));
assert.ok(Object.keys(Angular).length >= 10);
for (const adapter of [React, Vue])
  for (const name of [
    "Root",
    "Button",
    "Input",
    "Textarea",
    "Select",
    "Card",
    "Badge",
    "Message",
    "Dialog",
    "Tabs",
    "View",
    "CodeEditor",
  ])
    assert.ok(adapter[name], `${name} is exported`);
const react = renderToString(
  createElement(
    React.Root,
    { theme: "light" },
    createElement(React.Button, { type: "submit", disabled: true }, "Save"),
  ),
);
assert.match(react, /meridian-ui/);
assert.match(react, /type="submit"/);
assert.match(react, /disabled=""/);
const vue = await renderVue(
  h(
    Vue.Root,
    { theme: "dark" },
    {
      default: () =>
        h(Vue.Button, { type: "submit", disabled: true }, () => "Save"),
    },
  ),
);
assert.match(vue, /data-theme="dark"/);
assert.match(vue, /type="submit"/);
assert.match(vue, /disabled/);
console.log("packed consumers: core, React SSR, Vue SSR, Angular imports");
