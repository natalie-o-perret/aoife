import { defineComponent, h, mergeProps, type ButtonHTMLAttributes } from "vue";

export interface ButtonProps extends ButtonHTMLAttributes {
  variant?: "default" | "primary" | "text" | "icon";
}

export const Button = defineComponent<ButtonProps>(
  (props, { attrs, slots }) =>
    () =>
      h(
        "button",
        mergeProps(
          {
            type: "button",
            class: [
              "button",
              props.variant &&
                props.variant !== "default" &&
                `${props.variant}-button`,
            ],
          },
          attrs,
        ),
        slots.default?.(),
      ),
  { name: "MeridianButton", inheritAttrs: false, props: ["variant"] },
);
