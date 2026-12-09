import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { classes, panelId, selectedTab, tabId } from "@meridian-ui/core";
import { TabList } from "./tab-list.js";

export interface TabItem {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  panel: ReactNode;
}

export interface TabsProps extends Omit<
  ComponentPropsWithoutRef<"div">,
  "children"
> {
  id: string;
  label: string;
  value: string;
  items: readonly TabItem[];
  onValueChange: (value: string) => void;
  orientation?: "horizontal" | "vertical";
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  {
    id,
    label,
    value,
    items,
    onValueChange,
    orientation = "horizontal",
    className,
    ...props
  },
  ref,
) {
  const selected = selectedTab(items, value);
  return (
    <div
      {...props}
      ref={ref}
      id={id}
      className={classes("meridian-tabs", className)}
      data-orientation={orientation}
    >
      <TabList
        id={id}
        label={label}
        items={items}
        selected={selected}
        onValueChange={onValueChange}
        orientation={orientation}
      />
      <div className="meridian-tab-panels">
        {items.map((item) => (
          <div
            key={item.value}
            id={panelId(id, item.value)}
            className="meridian-tab-panel"
            role="tabpanel"
            aria-labelledby={tabId(id, item.value)}
            tabIndex={0}
            hidden={item.disabled || item.value !== selected}
          >
            {item.panel}
          </div>
        ))}
      </div>
    </div>
  );
});
