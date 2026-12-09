import {
  focusTab,
  nextTab,
  panelId,
  selectedTab,
  tabId,
} from "@meridian-ui/core";
import { defineComponent, h, mergeProps, ref } from "vue";
import { Button } from "./button.js";
import { tabPanels } from "./tab-panels.js";
import type { TabsProps } from "./tab-item.js";

export const Tabs = defineComponent<
  TabsProps,
  { "update:value": (value: string) => boolean }
>(
  (props, { attrs, emit }) => {
    const root = ref<HTMLDivElement>();
    const onKeydown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      const direction = root.value!.ownerDocument.defaultView!.getComputedStyle(
        root.value!,
      ).direction;
      const value = nextTab(
        props.items,
        props.value,
        event.key,
        props.orientation,
        direction === "rtl" ? "rtl" : "ltr",
      );
      if (value === null) return;
      event.preventDefault();
      emit("update:value", value);
      focusTab(root.value!, props.id, value);
    };
    return () => {
      const selected = selectedTab(props.items, props.value);
      return h(
        "div",
        mergeProps(attrs, {
          ref: root,
          id: props.id,
          class: "meridian-tabs",
          "data-orientation": props.orientation ?? "horizontal",
        }),
        [
          h(
            "div",
            {
              class: "meridian-tab-list",
              role: "tablist",
              "aria-label": props.label,
              "aria-orientation": props.orientation ?? "horizontal",
              onKeydown,
            },
            props.items.map((item) =>
              h(
                Button,
                {
                  key: item.value,
                  id: tabId(props.id, item.value),
                  class: "meridian-tab",
                  role: "tab",
                  "aria-controls": panelId(props.id, item.value),
                  "aria-selected": item.value === selected,
                  tabindex: item.value === selected ? 0 : -1,
                  disabled: item.disabled,
                  onClick: () =>
                    !item.disabled && emit("update:value", item.value),
                },
                () => item.label,
              ),
            ),
          ),
          tabPanels(props.id, props.items, selected),
        ],
      );
    };
  },
  {
    name: "MeridianTabs",
    inheritAttrs: false,
    props: ["id", "label", "value", "items", "orientation"],
    emits: { "update:value": (_value: string) => true },
  },
);
