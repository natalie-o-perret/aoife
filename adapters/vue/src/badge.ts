import { defineComponent, h, mergeProps, type HTMLAttributes } from "vue";

export interface BadgeProps extends HTMLAttributes {
  tone?: "success" | "warning" | "danger" | "accent";
}

export const Badge = defineComponent<BadgeProps>(
  (props, { attrs, slots }) =>
    () =>
      h(
        "span",
        mergeProps(attrs, { class: `badge badge-${props.tone ?? "accent"}` }),
        slots.default?.(),
      ),
  { name: "MeridianBadge", inheritAttrs: false, props: ["tone"] },
);
