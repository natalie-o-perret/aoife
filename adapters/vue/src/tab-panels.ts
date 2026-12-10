import { panelId, tabId } from "@aoife/core";
import { h } from "vue";
import type { TabItem } from "./tab-item.js";

export function tabPanels(
  id: string,
  items: readonly TabItem[],
  selected: string,
) {
  return h(
    "div",
    { class: "aoife-tab-panels" },
    items.map((item) =>
      h(
        "div",
        {
          key: item.value,
          id: panelId(id, item.value),
          class: "aoife-tab-panel",
          role: "tabpanel",
          "aria-labelledby": tabId(id, item.value),
          tabindex: 0,
          hidden: item.value !== selected,
        },
        [typeof item.panel === "function" ? item.panel() : item.panel],
      ),
    ),
  );
}
