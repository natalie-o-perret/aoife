import assert from "node:assert/strict";
import test from "node:test";
import { renderToString } from "@vue/server-renderer";
import { createSSRApp, h } from "vue";
import {
  Badge,
  Button,
  Card,
  Input,
  Message,
  Root,
  Select,
  Textarea,
} from "../dist/index.js";

const render = (component, props = {}, children) =>
  renderToString(createSSRApp({ render: () => h(component, props, children) }));

test("SSR keeps native attributes, defaults, classes and slots", async () => {
  assert.match(
    await render(Root, { theme: "system", appearance: "square" }),
    /data-theme="light" data-style="square"/,
  );
  assert.match(
    await render(
      Button,
      { variant: "primary", type: "submit", disabled: true, class: "caller" },
      () => "Send",
    ),
    /type="submit" class="button primary-button caller" disabled/,
  );
  assert.match(await render(Button), /type="button"/);
  const input = await render(Input, {
    name: "email",
    required: true,
    type: "email",
    value: "a@b.test",
    "aria-label": "Email",
  });
  assert.match(input, /name="email" required type="email"/);
  assert.match(input, /aria-label="Email" value="a@b.test"/);
  assert.match(
    await render(Textarea, { name: "notes", value: "Hello <Vue>" }),
    /class="input meridian-textarea" name="notes">Hello &lt;Vue&gt;<\/textarea>/,
  );
  assert.match(
    await render(Select, { name: "choice" }, () =>
      h("option", { value: "one" }, "One"),
    ),
    /<select name="choice" class="input"><option value="one">One<\/option><\/select>/,
  );
  assert.match(
    await render(Card, {}, () => "Card"),
    /<section class="panel meridian-card">Card<\/section>/,
  );
  assert.match(
    await render(Badge, { tone: "warning" }, () => "Warning"),
    /class="badge badge-warning"/,
  );
  assert.match(
    await render(Message),
    /role="status" class="meridian-message meridian-message-info"/,
  );
  assert.match(await render(Message, { role: "alert" }), /role="alert"/);
});

test("SSR controlled select preserves native string values and optgroups", async () => {
  const html = await render(
    Select,
    { value: ["two", "three"], multiple: true },
    () => [
      h("option", { value: "one" }, "One"),
      h("optgroup", { label: "More" }, [
        h("option", { value: "two" }, "Two"),
        h("option", "three"),
      ]),
    ],
  );
  assert.match(html, /<option value="one">One<\/option>/);
  assert.match(html, /<option value="two" selected>Two<\/option>/);
  assert.match(html, /<option selected>three<\/option>/);
});
