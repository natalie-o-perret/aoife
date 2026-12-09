import { observeTheme, type Appearance, type Theme } from "@meridian-ui/core";
import {
  defineComponent,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  ref,
  watchEffect,
  type HTMLAttributes,
} from "vue";

export interface RootProps extends HTMLAttributes {
  theme?: Theme;
  appearance?: Appearance;
}

export const Root = defineComponent<RootProps>(
  (props, { attrs, slots }) => {
    const system = ref<"light" | "dark">("light");
    let stop = () => {};
    onMounted(() => {
      stop = watchEffect((onCleanup) => {
        if (props.theme === "system") {
          onCleanup(observeTheme((theme) => (system.value = theme)));
        }
      });
    });
    onBeforeUnmount(() => stop());
    return () =>
      h(
        "div",
        mergeProps(attrs, {
          class: "meridian-ui",
          "data-theme":
            props.theme === "system" ? system.value : (props.theme ?? "light"),
          "data-style": props.appearance ?? "rounded",
        }),
        slots.default?.(),
      );
  },
  { name: "MeridianRoot", inheritAttrs: false, props: ["theme", "appearance"] },
);
