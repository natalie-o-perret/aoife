import { mountEngine } from "./engine_mount_ffi.mjs";
import { loadMonaco } from "./monaco_ffi.mjs";
import { createEditor } from "./code_editor_instance_ffi.mjs";

const mounted = new WeakSet();
export function mountCodeEditor(host, initial) {
  if (mounted.has(host) || host.childNodes.length)
    throw new Error("CodeEditor requires an empty, unowned host");
  mounted.add(host);
  const doc = host.ownerDocument;
  const view = doc.defaultView;
  const defaults = {
    value: "",
    label: "Code editor",
    language: "plaintext",
    readOnly: false,
    disabled: false,
    lineNumbers: true,
    wordWrap: false,
    minimap: false,
  };
  let options = { ...defaults, ...initial };
  let active = true;
  let editor;
  const fallback = doc.createElement("textarea");
  fallback.className = "input meridian-code-editor-fallback";
  const hint = doc.createElement("p");
  hint.className = "meridian-code-editor-hint";
  hint.setAttribute("role", "status");
  hint.textContent = "Loading code editor...";
  host.classList.add("meridian-code-editor-surface");
  host.dataset.editorState = "loading";
  host.append(fallback, hint);
  const changed = (value) => {
    options.value = value;
    options.onChange?.(value);
  };
  const input = () => changed(fallback.value);
  const blur = (event) => {
    if (!host.contains(event.relatedTarget))
      view.queueMicrotask(() => {
        if (active && !host.contains(doc.activeElement)) options.onBlur?.();
      });
  };
  fallback.addEventListener("input", input);
  host.addEventListener("focusout", blur);
  const sync = () => {
    for (const [key, value] of Object.entries(defaults))
      if (options[key] === undefined) options[key] = value;
    if (fallback.value !== options.value) fallback.value = options.value;
    fallback.setAttribute("aria-label", options.label);
    fallback.readOnly = options.readOnly;
    fallback.disabled = options.disabled;
    fallback.wrap = options.wordWrap ? "soft" : "off";
    editor?.update(options);
  };
  const observer = new view.MutationObserver((records) => {
    if (!host.isConnected) dispose();
    else if (
      records.some(
        ({ type, target }) => type === "attributes" && target.contains(host),
      )
    )
      sync();
  });
  observer.observe(doc, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-theme", "data-style", "style"],
  });
  function dispose() {
    if (!active) return;
    active = false;
    observer.disconnect();
    fallback.removeEventListener("input", input);
    host.removeEventListener("focusout", blur);
    editor?.dispose();
    host.replaceChildren();
    host.classList.remove("meridian-code-editor-surface");
    delete host.dataset.editorState;
    mounted.delete(host);
  }
  sync();
  const ready = loadMonaco(doc)
    .then((monaco) => {
      if (!active) return;
      const focused = doc.activeElement === fallback;
      host.replaceChildren();
      editor = createEditor(monaco, host, options, changed);
      sync();
      host.dataset.editorState = "ready";
      if (focused) editor.focus();
    })
    .catch(() => {
      if (!active) return;
      editor?.dispose();
      editor = undefined;
      host.replaceChildren(fallback, hint);
      host.dataset.editorState = "error";
      hint.textContent =
        "Code editor unavailable. You can still edit the plain text.";
    });
  return {
    ready,
    update(next) {
      if (active) {
        options = { ...options, ...next };
        sync();
      }
    },
    dispose,
  };
}

export function encode(label, language, value, options) {
  return JSON.stringify({
    label,
    language,
    value,
    readOnly: options.read_only,
    lineNumbers: options.line_numbers,
    wordWrap: options.word_wrap,
    minimap: options.minimap,
  });
}

export function mount(id) {
  return mountEngine(id, "data-code-editor", (host, view) => {
    const editor = mountCodeEditor(host, JSON.parse(host.dataset.codeEditor));
    return {
      update: (options) =>
        editor.update({
          ...options,
          onChange: (value) =>
            host.dispatchEvent(
              new view.CustomEvent("meridian-code-change", {
                bubbles: true,
                detail: { value },
              }),
            ),
        }),
      destroy: editor.dispose,
    };
  });
}
