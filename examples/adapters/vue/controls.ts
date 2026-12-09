import { Input, Select, Textarea, type SelectValue } from "@meridian-ui/vue";
import { defineComponent, h, ref } from "vue";

export const Controls = defineComponent(() => {
  const name = ref("");
  const choice = ref<SelectValue>("one");
  const notes = ref("");
  return () =>
    h(
      "form",
      {
        onSubmit: (event: Event) => event.preventDefault(),
        style: { display: "grid", gap: "16px" },
      },
      [
        h("label", [
          "Name",
          h(Input, {
            name: "name",
            required: true,
            value: name.value,
            "onUpdate:value": (value) => (name.value = value),
          }),
        ]),
        h("output", { "aria-label": "Name value" }, name.value),
        h("label", [
          "Choice",
          h(
            Select,
            {
              name: "choice",
              "aria-label": "Choice",
              value: choice.value,
              "onUpdate:value": (value) => (choice.value = value),
            },
            () => [
              h("option", { value: "one" }, "One"),
              h("option", { value: "two" }, "Two"),
            ],
          ),
        ]),
        h("output", { "aria-label": "Choice value" }, String(choice.value)),
        h("label", [
          "Notes",
          h(Textarea, {
            name: "notes",
            rows: 3,
            value: notes.value,
            "onUpdate:value": (value) => (notes.value = value),
          }),
        ]),
        h("output", { "aria-label": "Notes value" }, notes.value),
      ],
    );
});
