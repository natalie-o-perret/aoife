import { defineComponent, h, mergeProps, type HTMLAttributes } from "vue";

export const Card = defineComponent<HTMLAttributes>(
  (_props, { attrs, slots }) =>
    () =>
      h(
        "section",
        mergeProps(attrs, { class: "panel meridian-card" }),
        slots.default?.(),
      ),
  { name: "MeridianCard", inheritAttrs: false },
);
