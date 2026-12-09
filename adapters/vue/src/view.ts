import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  shallowRef,
  watch,
} from "vue";
import { mountView, type View as MountedView } from "@meridian-ui/core/view";
import type { Tree } from "@meridian-ui/core/data";

export interface ViewProps {
  tree: Tree<unknown>;
}

export const View = defineComponent<
  ViewProps,
  { message: (message: unknown) => boolean }
>(
  (props, { emit }) => {
    const host = shallowRef<HTMLDivElement>();
    let mounted: MountedView<unknown> | undefined;
    onMounted(() => {
      mounted = mountView(host.value!, props.tree, (message) =>
        emit("message", message),
      );
    });
    watch(
      () => props.tree,
      (tree) => mounted?.update(tree),
      { flush: "post" },
    );
    onBeforeUnmount(() => mounted?.dispose());
    return () => h("div", { ref: host });
  },
  {
    name: "MeridianView",
    inheritAttrs: false,
    props: ["tree"],
    emits: { message: (_message: unknown) => true },
  },
);
