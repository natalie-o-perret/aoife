import {
  Button,
  Input,
  Select,
  Textarea,
  type SelectValue,
} from "@meridian-ui/vue";
import { defineComponent, h, reactive, ref } from "vue";

export const NativeFixture = defineComponent(() => {
  const state = reactive({
    name: "Start",
    notes: "draft",
    choices: ["two"] as SelectValue | undefined,
    choiceEvents: 0,
    events: 0,
    disabled: false,
  });
  const input = ref<InstanceType<typeof Input>>();
  Object.assign(window, { vueNative: { state, input } });
  return () =>
    h("form", { id: "native-form" }, [
      h(Input, {
        ref: input,
        name: "name",
        "aria-label": "Native name",
        value: state.name,
        required: true,
        pattern: "[A-Za-z]+",
        disabled: state.disabled,
        "onUpdate:value": (value) => (state.name = value),
        onInput: () => state.events++,
      }),
      h(
        Select,
        {
          name: "choices",
          "aria-label": "Multiple choices",
          multiple: true,
          value: state.choices,
          "onUpdate:value": (value) => {
            state.choices = value;
            state.choiceEvents++;
          },
        },
        () => [
          h("option", { value: "one" }, "One"),
          h("optgroup", { label: "More" }, [
            h("option", { value: "two" }, "Two"),
            h("option", { value: "03" }, "Three"),
          ]),
        ],
      ),
      h(Textarea, {
        name: "notes",
        "aria-label": "Native notes",
        value: state.notes,
        "onUpdate:value": (value) => (state.notes = value),
      }),
      h(Button, {}, () => "Not a submit"),
      h(Button, { disabled: true }, () => "Disabled button"),
    ]);
});
