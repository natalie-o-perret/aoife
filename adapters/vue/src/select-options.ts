import { cloneVNode, isVNode, type VNode } from "vue";
import type { SelectValue } from "./select.js";

// Render-function SSR does not apply v-model's selected attributes to options.
export function selectOptions(nodes: VNode[], value: SelectValue): VNode[] {
  const values = typeof value === "string" ? [value] : value;
  return nodes.map((node) => {
    if (node.type === "option") {
      return cloneVNode(node, {
        selected: values.includes(
          String(node.props?.value ?? node.children ?? ""),
        ),
      });
    }
    if (!Array.isArray(node.children)) return node;
    const clone = cloneVNode(node);
    clone.children = node.children.map((child) =>
      isVNode(child) ? selectOptions([child], value)[0] : child,
    );
    return clone;
  });
}
