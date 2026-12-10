import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import {
  applyTheme,
  workerKind,
  themeRules,
} from "../src/meridian_ui/monaco_ffi.mjs";

test("Monaco uses language-service workers only for supported services", () => {
  for (const [language, worker] of [
    ["typescript", "ts"],
    ["json", "json"],
    ["scss", "css"],
    ["razor", "html"],
    ["clojure", "editor"],
    ["__proto__", "editor"],
  ])
    assert.equal(workerKind(language), worker);
});

test("Monaco syntax rules use valid Meridian colours", () => {
  const tokens = {
    "--ink": "#2c2535",
    "--accent": "#b41472",
    "--muted": "#716579",
  };
  const rules = themeRules({
    getPropertyValue: (key) => tokens[key] ?? "invalid",
  });
  assert.deepEqual(
    rules.find(({ token }) => token === "keyword"),
    { token: "keyword", foreground: "b41472" },
  );
  assert.equal(
    rules.find(({ token }) => token === "comment").fontStyle,
    "italic",
  );
  assert.ok(rules.every(({ foreground }) => /^[0-9a-f]{6}$/.test(foreground)));
});

test("text updates reuse the Monaco theme while palette changes redefine it", () => {
  const tokens = {
    "--ink": "#2c2535",
    "--accent": "#b41472",
    "--panel": "#fffefd",
  };
  const definitions = [];
  let active;
  const monaco = {
    editor: {
      defineTheme: (name, theme) => definitions.push({ name, theme }),
      setTheme: (name) => {
        active = name;
      },
    },
  };
  const root = {};
  const element = {
    closest: () => root,
    ownerDocument: {
      defaultView: {
        getComputedStyle: () => ({
          getPropertyValue: (key) => tokens[key] ?? "",
        }),
      },
    },
  };
  applyTheme(monaco, element, false);
  applyTheme(monaco, element, false);
  assert.equal(definitions.length, 1);
  monaco.editor.setTheme("caller-theme");
  applyTheme(monaco, element, false);
  assert.equal(definitions.length, 1);
  assert.equal(active, "meridian");
  tokens["--accent"] = "#123456";
  applyTheme(monaco, element, false);
  assert.equal(definitions.length, 2);
  assert.equal(
    definitions[1].theme.rules.find((rule) => rule.token === "keyword")
      .foreground,
    "123456",
  );
  applyTheme(monaco, element, true);
  assert.equal(definitions.length, 3);
  assert.equal(definitions[2].theme.base, "vs-dark");
});

test("the Monaco bundle uses the pinned sanitizer, not its embedded copy", async () => {
  const source = await readFile(
    "src/meridian_ui/internal/vendor/monaco/editor.mjs",
    "utf8",
  );
  assert.match(source, /DOMPurify 3\.5\.1/);
  assert.doesNotMatch(source, /DOMPurify 3\.4\./);
});
