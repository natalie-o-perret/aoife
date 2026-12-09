import assert from "node:assert/strict";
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

assert.equal(typeof mount, "function");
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
