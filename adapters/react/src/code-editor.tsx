import {
  useEffect,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
} from "react";
import {
  mountCodeEditor,
  type CodeEditor as Editor,
  type CodeEditorOptions,
} from "@aoife/core/code-editor";

const useDomEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface CodeEditorProps
  extends
    Omit<ComponentPropsWithoutRef<"div">, "onChange" | "onBlur">,
    CodeEditorOptions {}

export function CodeEditor({
  value,
  label,
  language,
  readOnly,
  disabled,
  lineNumbers,
  wordWrap,
  minimap,
  onChange,
  onBlur,
  className = "",
  ...attrs
}: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<Editor>();
  const current = useRef({ onChange, onBlur });
  current.current = { onChange, onBlur };
  useDomEffect(() => {
    editor.current = mountCodeEditor(host.current!, {
      value,
      onChange: (text) => current.current.onChange?.(text),
      onBlur: () => current.current.onBlur?.(),
    });
    return () => {
      editor.current?.dispose();
      editor.current = undefined;
    };
  }, []);
  useDomEffect(() =>
    editor.current?.update({
      value,
      label,
      language,
      readOnly,
      disabled,
      lineNumbers,
      wordWrap,
      minimap,
    }),
  );
  return (
    <div {...attrs} className={`aoife-code-editor ${className}`}>
      <div ref={host} />
      <p className="aoife-code-editor-hint">
        Tab indents. Ctrl+M toggles Tab navigation (Ctrl+Shift+M on macOS).
      </p>
    </div>
  );
}
