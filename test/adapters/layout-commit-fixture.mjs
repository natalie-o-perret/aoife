import { createElement, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { CodeEditor, View } from "@meridian-ui/react";
import { node, text } from "@meridian-ui/core/data";
import { loadMonaco } from "@meridian-ui/core/runtime/meridian_ui/meridian_ui/monaco_ffi.mjs";

window.layoutSnapshots = [];
let monaco;
loadMonaco(document).then((value) => {
  monaco = value;
});
function Example() {
  const [value, setValue] = useState(0);
  const host = useRef(null);
  useLayoutEffect(() => {
    const model = monaco?.editor
      .getEditors()
      .find((editor) => host.current.contains(editor.getDomNode()));
    layoutSnapshots.push({
      view: host.current.querySelector("button")?.textContent ?? null,
      code:
        model?.getValue() ??
        host.current.querySelector(".meridian-code-editor-fallback")?.value ??
        null,
    });
  }, [value]);
  return createElement(
    "main",
    { ref: host, className: "meridian-ui" },
    createElement(View, {
      tree: node("button", { onClick: () => value + 1 }, [
        text(`Count ${value}`),
      ]),
      onMessage: setValue,
    }),
    createElement(CodeEditor, {
      value: `const count = ${value};`,
      label: "Code",
    }),
  );
}
const root = createRoot(document.getElementById("host"));
root.render(createElement(Example));
window.stopFixture = () => root.unmount();
