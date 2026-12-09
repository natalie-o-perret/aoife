import { keyDestination } from "../../../src/meridian_ui/widgets_ffi.mjs";

export const tabId = (id, value) => `${id}-tab-${encodeURIComponent(value)}`;
export const panelId = (id, value) =>
  `${id}-panel-${encodeURIComponent(value)}`;

export function selectedTab(items, value) {
  return (
    items.find((item) => item.value === value && !item.disabled)?.value ??
    items.find((item) => !item.disabled)?.value ??
    ""
  );
}

export function nextTab(
  items,
  value,
  key,
  orientation = "horizontal",
  dir = "ltr",
) {
  const enabled = items.filter((item) => !item.disabled);
  const index = enabled.findIndex(
    (item) => item.value === selectedTab(items, value),
  );
  const next = keyDestination(
    key,
    index,
    enabled.length,
    orientation,
    dir === "rtl",
  );
  return next < 0 ? null : enabled[next].value;
}

export function focusTab(root, id, value) {
  root.ownerDocument.getElementById(tabId(id, value))?.focus();
}
