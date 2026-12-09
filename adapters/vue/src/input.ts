import { defineComponent, h, mergeProps, type InputHTMLAttributes } from "vue";

export interface InputProps extends Omit<InputHTMLAttributes, "value"> {
  value?: string | number;
}

export const Input = defineComponent<
  InputProps,
  { "update:value": (value: string) => boolean }
>(
  (props, { attrs, emit }) =>
    () =>
      h(
        "input",
        mergeProps(
          {
            class: "input",
            onInput: (event: Event) =>
              emit("update:value", (event.target as HTMLInputElement).value),
          },
          attrs,
          props.value === undefined ? {} : { value: props.value },
        ),
      ),
  {
    name: "MeridianInput",
    inheritAttrs: false,
    props: ["value"],
    emits: { "update:value": (_value: string) => true },
  },
);
