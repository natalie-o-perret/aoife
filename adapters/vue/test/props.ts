import { h, ref } from "vue";
import {
  Button,
  Dialog,
  Input,
  Root,
  Select,
  Tabs,
  Textarea,
  CodeEditor,
} from "../src/index.js";

const input = ref<InstanceType<typeof Input>>();
h(Input, {
  ref: input,
  value: "name",
  required: true,
  "onUpdate:value": (value) => value.toUpperCase(),
  onInput: (event) => event.preventDefault(),
});
input.value?.$el.focus();
h(Button, { type: "submit", variant: "primary", disabled: true });
h(Root, { theme: "system", appearance: "fantasy" });
h(CodeEditor, {
  modelValue: "draft",
  label: "Code",
  "onUpdate:modelValue": (value) => value.toUpperCase(),
});
h(Textarea, {
  value: "draft",
  rows: 3,
  "onUpdate:value": (value) => value.toUpperCase(),
});
h(Select, {
  value: ["one"],
  multiple: true,
  "onUpdate:value": (value) => String(value),
});
h(Dialog, {
  id: "dialog",
  title: "Example",
  open: false,
  "onUpdate:open": (value) => !value,
});
h(Tabs, {
  id: "tabs",
  label: "Example",
  value: "one",
  items: [{ value: "one", label: "One", panel: "Panel" }],
  "onUpdate:value": (value) => value.toUpperCase(),
});

// @ts-expect-error Theme is a closed union.
h(Root, { theme: "sepia" });
// @ts-expect-error Controlled inputs emit native strings, not parsed numbers.
h(Input, { "onUpdate:value": (value: number) => value.toFixed() });
// @ts-expect-error Dialog requires an accessible title.
h(Dialog, { id: "dialog", open: true });
h(Tabs, {
  id: "tabs",
  label: "Example",
  value: "one",
  // @ts-expect-error Tabs require labelled items and panel content.
  items: [{ value: "one" }],
});
