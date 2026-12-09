import type { Tone } from "@meridian-ui/core";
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
            class: `meridian-message meridian-message-${props.tone ?? "info"}`,
          },
          attrs,
        ),
        slots.default?.(),
      ),
  { name: "MeridianMessage", inheritAttrs: false, props: ["tone"] },
);
