import type { TabValue } from "@meridian-ui/core";
import type { HTMLAttributes, VNodeChild } from "vue";

export interface TabItem extends TabValue {
  label: string;
  panel: VNodeChild | (() => VNodeChild);
}

export interface TabsProps extends Omit<HTMLAttributes, "id"> {
  id: string;
  label: string;
  value: string;
  items: readonly TabItem[];
  orientation?: "horizontal" | "vertical";
}
