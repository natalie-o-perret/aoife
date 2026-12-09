import { syncDialog } from "@meridian-ui/core";
import {
  defineComponent,
  h,
  mergeProps,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type DialogHTMLAttributes,
} from "vue";
import { Button } from "./button.js";

export interface DialogProps extends Omit<
  DialogHTMLAttributes,
  "id" | "title" | "open"
> {
  id: string;
  title: string;
  open: boolean;
}

export const Dialog = defineComponent<
  DialogProps,
  { "update:open": (open: boolean) => boolean }
>(
  (props, { attrs, slots, emit }) => {
    const element = ref<HTMLDialogElement>();
    const sync = () => element.value && syncDialog(element.value, props.open);
    const requestClose = () => emit("update:open", false);
    onMounted(sync);
    watch(() => props.open, sync, { flush: "post" });
    onBeforeUnmount(() => element.value && syncDialog(element.value, false));
    return () =>
      h(
        "dialog",
        mergeProps({ style: { inset: "0", margin: "auto" } }, attrs, {
          ref: element,
          id: props.id,
          class: "meridian-dialog",
          "aria-labelledby": `${props.id}-title`,
          onCancel: (event: Event) => {
            event.preventDefault();
            requestClose();
          },
          onClose: () => {
            if (props.open && !element.value?.open) {
              requestClose();
              void nextTick(sync);
            }
          },
        }),
        [
          h("header", { class: "meridian-dialog-header" }, [
            h("h2", { id: `${props.id}-title` }, props.title),
            h(
              Button,
              {
                variant: "icon",
                "aria-label": `Close ${props.title}`,
                onClick: requestClose,
              },
              () => "×",
            ),
          ]),
          h("div", { class: "meridian-dialog-content" }, slots.default?.()),
        ],
      );
  },
  {
    name: "MeridianDialog",
    inheritAttrs: false,
    props: {
      id: { type: String, required: true },
      title: { type: String, required: true },
      open: { type: Boolean, required: true },
    },
    emits: { "update:open": (_open: boolean) => true },
  },
);
