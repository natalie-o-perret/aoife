import { applyTheme } from "./monaco_ffi.mjs";

export function createEditor(monaco, host, initial, changed) {
  const editor = monaco.editor.create(host, {
    value: initial.value,
    automaticLayout: true,
    scrollBeyondLastLine: false,
    fixedOverflowWidgets: true,
  });
  let writing = false;
  const change = editor.onDidChangeModelContent(() => {
    if (!writing) changed(editor.getValue());
  });
  return {
    update(options) {
      editor.updateOptions({
        ariaLabel: options.label,
        readOnly: options.readOnly || options.disabled,
        domReadOnly: options.readOnly || options.disabled,
        lineNumbers: options.lineNumbers ? "on" : "off",
        wordWrap: options.wordWrap ? "on" : "off",
        minimap: { enabled: options.minimap },
      });
      const input = editor.getDomNode()?.querySelector('[role="textbox"]');
      input?.setAttribute(
        "aria-readonly",
        String(options.readOnly || options.disabled),
      );
      input?.setAttribute("aria-disabled", String(options.disabled));
      if (input) input.tabIndex = options.disabled ? -1 : 0;
      const language = monaco.languages
        .getLanguages()
        .some(({ id }) => id === options.language)
        ? options.language
        : "plaintext";
      const model = editor.getModel();
      if (model.getLanguageId() !== language)
        monaco.editor.setModelLanguage(model, language);
      if (editor.getValue() !== options.value) {
        const selection = editor.saveViewState();
        writing = true;
        try {
          editor.setValue(options.value);
        } finally {
          writing = false;
        }
        editor.restoreViewState(selection);
        editor.render();
      }
      const root = host.closest(".aoife");
      applyTheme(monaco, host, root?.dataset.theme === "dark");
    },
    focus() {
      editor.focus();
    },
    dispose() {
      const model = editor.getModel();
      change.dispose();
      editor.dispose();
      model?.dispose();
    },
  };
}
