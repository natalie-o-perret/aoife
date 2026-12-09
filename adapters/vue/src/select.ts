import {
  defineComponent,
  h,
  mergeProps,
  ref,
  vModelSelect,
  withDirectives,
  type SelectHTMLAttributes,
} from "vue";
import { selectOptions } from "./select-options.js";

export type SelectValue = string | readonly string[];
export interface SelectProps extends Omit<SelectHTMLAttributes, "value"> {
  value?: SelectValue;
}

export const Select = defineComponent<
  SelectProps,
  { "update:value": (value: SelectValue) => boolean }
>(
  (props, { attrs, slots, emit }) => {
    const element = ref<HTMLSelectElement>();
    const update = () => {
      const select = element.value!;
      emit(
        "update:value",
        select.multiple
          ? Array.from(select.selectedOptions, (option) => option.value)
          : select.value,
      );
    };
    return () => {
      const options = slots.default?.() ?? [];
      const node = h(
        "select",
        mergeProps(attrs, {
          class: "input",
          ref: element,
          onChange: update,
          // One native listener emits even when controlledness changes.
          "onUpdate:modelValue": () => {},
        }),
        props.value === undefined
          ? options
          : selectOptions(options, props.value),
      );
      return props.value === undefined
        ? node
        : withDirectives(node, [[vModelSelect, props.value]]);
    };
  },
  {
    name: "MeridianSelect",
    inheritAttrs: false,
    props: ["value"],
    emits: { "update:value": (_value: SelectValue) => true },
  },
);
