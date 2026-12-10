import type { Tone } from "@aoife/core";
import { defineComponent, h, mergeProps, type HTMLAttributes } from "vue";

export interface MessageProps extends HTMLAttributes {
  tone?: Tone;
}

export const Message = defineComponent<MessageProps>(
  (props, { attrs, slots }) =>
    () =>
      h(
        "div",
        mergeProps(
          {
            role: "status",
            class: `aoife-message aoife-message-${props.tone ?? "info"}`,
          },
          attrs,
        ),
        slots.default?.(),
      ),
  { name: "AoifeMessage", inheritAttrs: false, props: ["tone"] },
);
