import {
  defineComponent,
  h,
  mergeProps,
  type TextareaHTMLAttributes,
} from "vue";

export interface TextareaProps extends Omit<TextareaHTMLAttributes, "value"> {
  value?: string;
}

export const Textarea = defineComponent<
  TextareaProps,
  { "update:value": (value: string) => boolean }
>(
  (props, { attrs, slots, emit }) =>
    () =>
      h(
        "textarea",
        mergeProps(
          {
            class: "input meridian-textarea",
            onInput: (event: Event) =>
              emit("update:value", (event.target as HTMLTextAreaElement).value),
          },
          attrs,
          props.value === undefined ? {} : { value: props.value },
        ),
        slots.default?.(),
      ),
  {
    name: "MeridianTextarea",
    inheritAttrs: false,
    props: ["value"],
    emits: { "update:value": (_value: string) => true },
  },
);
