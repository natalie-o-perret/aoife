import { focusTab, nextTab, panelId, tabId } from "@meridian-ui/core";
import { Button } from "./button.js";
import type { TabsProps } from "./tabs.js";

interface TabListProps extends Pick<
  TabsProps,
  "id" | "label" | "items" | "onValueChange"
> {
  selected: string;
  orientation: "horizontal" | "vertical";
}

export function TabList({
  id,
  label,
  items,
  selected,
  onValueChange,
  orientation,
}: TabListProps) {
  return (
    <div
      className="meridian-tab-list"
      role="tablist"
      aria-label={label}
      aria-orientation={orientation}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const direction =
          getComputedStyle(event.currentTarget).direction === "rtl"
            ? "rtl"
            : "ltr";
        const next = nextTab(
          items,
          selected,
          event.key,
          orientation,
          direction,
        );
        if (next === null || event.defaultPrevented) return;
        event.preventDefault();
        onValueChange(next);
        focusTab(event.currentTarget, id, next);
      }}
    >
      {items.map((item) => (
        <Button
          key={item.value}
          id={tabId(id, item.value)}
          className="meridian-tab"
          role="tab"
          aria-controls={panelId(id, item.value)}
          aria-selected={!item.disabled && item.value === selected}
          tabIndex={!item.disabled && item.value === selected ? 0 : -1}
          disabled={item.disabled}
          onClick={() => onValueChange(item.value)}
        >
          {item.label}
        </Button>
      ))}
    </div>
  );
}
