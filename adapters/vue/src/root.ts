import { observeTheme, type Appearance, type Theme } from "@aoife/core";
import { mountScrollbars } from "@aoife/core/scrollbars";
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
    const element = ref<HTMLElement>();
    let scrollbars: ReturnType<typeof mountScrollbars> | undefined;
    let stop = () => {};
    onMounted(() => {
      scrollbars = mountScrollbars(element.value!);
      stop = watchEffect((onCleanup) => {
        if (props.theme === "system") {
          onCleanup(observeTheme((theme) => (system.value = theme)));
        }
      });
    });
    onBeforeUnmount(() => {
      stop();
      scrollbars?.dispose();
    });
    return () =>
      h(
        "div",
        mergeProps(attrs, {
          class: "aoife",
          ref: element,
          "data-theme":
            props.theme === "system" ? system.value : (props.theme ?? "light"),
          "data-style": props.appearance ?? "rounded",
        }),
        slots.default?.(),
      );
  },
  { name: "AoifeRoot", inheritAttrs: false, props: ["theme", "appearance"] },
);
