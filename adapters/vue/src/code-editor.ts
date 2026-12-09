import {
  defineComponent,
  h,
  onMounted,
  onBeforeUnmount,
  shallowRef,
  watchEffect,
  type HTMLAttributes,
} from "vue";
import {
  mountCodeEditor,
  type CodeEditor as Editor,
  type CodeEditorOptions,
} from "@meridian-ui/core/code-editor";

export interface CodeEditorProps
  extends
    Omit<CodeEditorOptions, "value" | "onChange" | "onBlur">,
    HTMLAttributes {
  modelValue: string;
}
export const CodeEditor = defineComponent<
  CodeEditorProps,
  {
    "update:modelValue": (value: string) => boolean;
    blur: () => boolean;
  }
>(
  (props, { attrs, emit }) => {
    const host = shallowRef<HTMLDivElement>();
    let editor: Editor | undefined;
    onMounted(() => {
      editor = mountCodeEditor(host.value!, {
        ...props,
        value: props.modelValue,
        onChange: (value) => emit("update:modelValue", value),
        onBlur: () => emit("blur"),
      });
    });
    watchEffect(
      () => {
        const {
          modelValue,
          label,
          language,
          readOnly,
          disabled,
          lineNumbers,
          wordWrap,
          minimap,
        } = props;
        editor?.update({
          value: modelValue,
          label,
          language,
          readOnly,
          disabled,
          lineNumbers,
          wordWrap,
          minimap,
        });
      },
      { flush: "post" },
    );
    onBeforeUnmount(() => editor?.dispose());
    return () =>
      h("div", { ...attrs, class: ["meridian-code-editor", attrs.class] }, [
        h("div", { ref: host }),
        h(
          "p",
          { class: "meridian-code-editor-hint" },
          "Tab indents. Ctrl+M toggles Tab navigation (Ctrl+Shift+M on macOS).",
        ),
      ]);
  },
  {
    name: "MeridianCodeEditor",
    inheritAttrs: false,
    props: [
      "modelValue",
      "label",
      "language",
      "readOnly",
      "disabled",
      "lineNumbers",
      "wordWrap",
      "minimap",
    ],
    emits: { "update:modelValue": (_value: string) => true, blur: () => true },
  },
);
