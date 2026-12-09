import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { workerKind, themeRules } from "../src/meridian_ui/monaco_ffi.mjs";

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

test("the Monaco bundle uses the pinned sanitizer, not its embedded copy", async () => {
  const source = await readFile(
    "src/meridian_ui/internal/vendor/monaco/editor.mjs",
    "utf8",
  );
  assert.match(source, /DOMPurify 3\.5\.1/);
  assert.doesNotMatch(source, /DOMPurify 3\.4\./);
});
