import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import * as ui from "@aoife/react";

test("the public package renders native controls without browser globals", () => {
  const html = renderToString(
    h(
      ui.Root,
      { theme: "system", appearance: "square", className: "caller" },
      h(
        ui.Card,
        null,
        h(ui.Button, null, "Default"),
        h(
          ui.Button,
          { type: "submit", variant: "primary", disabled: true },
          "Save",
        ),
        h(ui.Input, { name: "name", required: true, defaultValue: "Ada" }),
        h(ui.Textarea, { name: "notes", defaultValue: "Note" }),
        h(
          ui.Select,
          { name: "choice", defaultValue: "b" },
          h("option", { value: "a" }, "A"),
          h("option", { value: "b" }, "B"),
        ),
        h(ui.Badge, { tone: "success" }, "Ready"),
        h(ui.Message, { role: "alert" }, "Notice"),
      ),
    ),
  );
  for (const fragment of [
    'class="aoife caller"',
    'data-theme="light"',
    'data-style="square"',
    'class="panel aoife-card"',
    'type="button"',
    'type="submit"',
    'disabled=""',
    'name="name"',
    'required=""',
    'value="Ada"',
    "input aoife-textarea",
    'value="b" selected=""',
    "badge-success",
    'role="alert"',
  ])
    assert.ok(html.includes(fragment), fragment);
});
