import { Dialog, Tabs, type TabItem } from "@meridian-ui/vue";
import { defineComponent, h, reactive } from "vue";

const items: TabItem[] = [
  {
    value: "a/b",
    label: "First",
    panel: () => h("input", { "aria-label": "Panel draft" }),
  },
  {
    value: "disabled",
    label: "Disabled",
    disabled: true,
    panel: "Disabled panel",
  },
  { value: "second", label: "Second", panel: "Second panel" },
];

export const ControlledFixture = defineComponent(() => {
  const state = reactive({
    open: false,
    tab: "a/b",
    accept: false,
    closeIntents: 0,
    tabIntents: 0,
    orientation: "horizontal" as "horizontal" | "vertical",
    dir: "ltr",
  });
  Object.assign(window, { vueControlled: state });
  return () =>
    h("section", { dir: state.dir }, [
      h(
        "button",
        {
          onClick: (event: MouseEvent) => {
            (event.currentTarget as HTMLButtonElement).focus();
            state.open = true;
          },
        },
        "Fixture opener",
      ),
      h(
        Dialog,
        {
          id: "controlled-dialog",
          title: "Controlled dialog",
          open: state.open,
          "onUpdate:open": (open) => {
            state.closeIntents++;
            if (state.accept) state.open = open;
          },
        },
        () => [
          h("input", { "aria-label": "Dialog draft" }),
          h("form", { method: "dialog" }, [
            h("button", { value: "ok" }, "Native close"),
          ]),
        ],
      ),
      h(Tabs, {
        id: "controlled-tabs",
        label: "Controlled tabs",
        items,
        value: state.tab,
        orientation: state.orientation,
        "onUpdate:value": (value) => {
          state.tabIntents++;
          if (state.accept) state.tab = value;
        },
      }),
    ]);
});
