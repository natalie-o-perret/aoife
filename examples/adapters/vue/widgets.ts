import { Button, Dialog, Tabs, type TabItem } from "@meridian-ui/vue";
import { defineComponent, h, ref } from "vue";
import { Controls } from "./controls.js";

const items: TabItem[] = [
  { value: "first", label: "First", panel: "First panel" },
  {
    value: "disabled",
    label: "Disabled",
    disabled: true,
    panel: "Disabled panel",
  },
  { value: "second", label: "Second", panel: "Second panel" },
];

export const Widgets = defineComponent(() => {
  const count = ref(0);
  const tab = ref("first");
  const open = ref(false);
  return () =>
    h(
      "div",
      { style: { display: "grid", gap: "16px", marginBlockStart: "16px" } },
      [
        h(Controls),
        h(
          Button,
          { variant: "primary", onClick: () => count.value++ },
          () => "Increment",
        ),
        h("output", { "aria-label": "Count" }, String(count.value)),
        h(Tabs, {
          id: "example-tabs",
          label: "Example tabs",
          items,
          value: tab.value,
          "onUpdate:value": (value) => (tab.value = value),
        }),
        h(
          Button,
          {
            onClick: (event: MouseEvent) => {
              (event.currentTarget as HTMLButtonElement).focus();
              open.value = true;
            },
          },
          () => "Open dialog",
        ),
        h(
          Dialog,
          {
            id: "example-dialog",
            title: "Example dialog",
            open: open.value,
            "onUpdate:open": (value) => (open.value = value),
          },
          () => [
            h("p", "This native dialog remains mounted when closed"),
            h(Button, { onClick: () => (open.value = false) }, () => "Confirm"),
          ],
        ),
      ],
    );
});
