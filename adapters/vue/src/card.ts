import { defineComponent, h, mergeProps, type HTMLAttributes } from "vue";

export const Card = defineComponent<HTMLAttributes>(
  (_props, { attrs, slots }) =>
    () =>
      h(
        "section",
        mergeProps(attrs, { class: "panel aoife-card" }),
        slots.default?.(),
      ),
  { name: "AoifeCard", inheritAttrs: false },
);
