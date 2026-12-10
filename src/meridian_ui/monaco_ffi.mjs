// Monaco, its workers and its styles load on the first mount, never with the page.
const workers = {
  editor: () => import("./internal/vendor/monaco/editor-worker.mjs"),
  json: () => import("./internal/vendor/monaco/json-worker.mjs"),
  css: () => import("./internal/vendor/monaco/css-worker.mjs"),
  html: () => import("./internal/vendor/monaco/html-worker.mjs"),
  ts: () => import("./internal/vendor/monaco/ts-worker.mjs"),
};
const services = {
  json: "json",
  css: "css",
  scss: "css",
  less: "css",
  html: "html",
  handlebars: "html",
  razor: "html",
  typescript: "ts",
  javascript: "ts",
};
const sources = new Map();

/** Monaco worker labels are language IDs. Anything else uses the base worker. */
export const workerKind = (label) =>
  Object.hasOwn(services, label) ? services[label] : "editor";

// Blob workers avoid worker URL rewriting. Strict CSPs need `worker-src blob:`.
async function createWorker(label) {
  const kind = workerKind(label);
  if (!sources.has(kind))
    sources.set(
      kind,
      workers[kind]().then(({ default: source }) =>
        URL.createObjectURL(new Blob([source], { type: "text/javascript" })),
      ),
    );
  return new Worker(await sources.get(kind), { name: label });
}

let engine;
export function loadMonaco(document) {
  engine ??= Promise.all([
    import("./internal/vendor/monaco/editor.mjs"),
    import("./internal/vendor/monaco/styles.mjs"),
  ])
    .then(([monaco, styles]) => {
      // Keep an environment the application already configured.
      globalThis.MonacoEnvironment ??= {
        getWorker: (_, label) => createWorker(label),
      };
      return { monaco, styles: styles.default };
    })
    .catch((error) => {
      engine = undefined;
      throw error;
    });
  return engine.then(({ monaco, styles }) => {
    if (!document.querySelector("style[data-meridian-monaco]")) {
      const style = document.createElement("style");
      style.dataset.meridianMonaco = "";
      style.textContent = styles;
      document.head.append(style);
    }
    return monaco;
  });
}

const hex = (value) =>
  /^#[0-9a-f]{6}$/i.test(value) ? value.slice(1) : undefined;

/** Syntax colours match CodeBlock. Monaco applies one theme to every editor. */
export function themeRules(style) {
  const token = (name) => hex(style.getPropertyValue(`--${name}`).trim());
  return [
    ["", "ink"],
    ["keyword", "accent"],
    ["annotation", "accent"],
    ["tag", "accent"],
    ["string", "green"],
    ["number", "amber"],
    ["type", "blue"],
    ["attribute.name", "blue"],
    ["comment", "muted"],
  ]
    .map(([name, colour]) => ({
      token: name,
      foreground: token(colour),
      ...(name === "comment" ? { fontStyle: "italic" } : {}),
    }))
    .filter((rule) => rule.foreground);
}

const themes = new WeakMap();

export function applyTheme(monaco, element, dark) {
  const root = element.closest(".meridian-ui") ?? element;
  const style = element.ownerDocument.defaultView.getComputedStyle(root);
  const theme = {
    base: dark ? "vs-dark" : "vs",
    inherit: true,
    rules: themeRules(style),
    colors: Object.fromEntries(
      [
        ["editor.background", "--panel"],
        ["editor.foreground", "--ink"],
        ["editorCursor.foreground", "--accent"],
      ]
        .map(([name, token]) => [name, style.getPropertyValue(token).trim()])
        .filter(([, value]) => /^#[0-9a-f]{6}$/i.test(value)),
    ),
  };
  const key = JSON.stringify(theme);
  if (themes.get(monaco) !== key) {
    monaco.editor.defineTheme("meridian", theme);
    themes.set(monaco, key);
  }
  monaco.editor.setTheme("meridian");
}
