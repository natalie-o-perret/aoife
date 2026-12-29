import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

export function preserveScrollbarContent(source) {
  const children =
    "let ct = contents(nt.find((t => t && !elementIsGenerated(t))));";
  const focus = "      focusVisible: false\n";
  const probe = "  const d = getFocusableScrollers(s);";
  const restore = "  if (t && t.focus) {";
  // shortcut: targets OverlayScrollbars 2.17.1, recheck these guards on upgrades.
  for (const fragment of [children, focus, probe, restore])
    assert.equal(
      source.split(fragment).length,
      2,
      "OverlayScrollbars DOM setup changed",
    );
  // E means the viewport is the existing target, so its children must stay put.
  // Only generated viewports need the focus probe, which can activate an iframe.
  return source
    .replace(
      children,
      "let ct = E ? [] : contents(nt.find((t => t && !elementIsGenerated(t))));",
    )
    .replace(focus, "")
    .replace(probe, "  const d = false;")
    .replace(
      restore,
      "  if (t && t.focus && t.ownerDocument.activeElement !== t) {",
    );
}

export const scrollbarDom = {
  name: "scrollbar-owned-content",
  setup(build) {
    build.onLoad(
      { filter: /[/\\]overlayscrollbars[/\\]overlayscrollbars\.mjs$/ },
      async ({ path }) => ({
        contents: preserveScrollbarContent(await readFile(path, "utf8")),
        loader: "js",
      }),
    );
  },
};
