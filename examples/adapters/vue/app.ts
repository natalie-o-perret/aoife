import { Badge, Button, Card, Message, Root } from "@meridian-ui/vue";
import { defineComponent, h, ref } from "vue";
import { Widgets } from "./widgets.js";

export const App = defineComponent(() => {
  const dark = ref(false);
  const show = ref(true);
  return () =>
    h(
      Root,
      {
        theme: dark.value ? "dark" : "light",
        appearance: "rounded",
        style: { padding: "24px", minHeight: "100dvh" },
      },
      () => [
        h("h1", "Meridian Vue"),
        h(
          Button,
          { onClick: () => (dark.value = !dark.value) },
          () => "Toggle theme",
        ),
        h("label", { style: { display: "block", marginBlock: "16px" } }, [
          h("input", {
            type: "checkbox",
            checked: show.value,
            onChange: (event: Event) =>
              (show.value = (event.target as HTMLInputElement).checked),
          }),
          " Show widgets",
        ]),
        h(Card, {}, () => [
          h(Message, {}, () => "Shared Meridian styles, native Vue state"),
          h(Badge, { tone: "success" }, () => "Vue 3"),
          show.value ? h(Widgets) : null,
        ]),
      ],
    );
});
