import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { preserveScrollbarContent } from "../scripts/engines/scrollbar-dom.mjs";

test("the pinned scrollbar engine retains owned children and native focus visibility", async () => {
  const source = await readFile(
    "node_modules/overlayscrollbars/overlayscrollbars.mjs",
    "utf8",
  );
  const patched = preserveScrollbarContent(source);
  assert.ok(patched.includes("let ct = E ? [] : contents("));
  assert.ok(!patched.includes("focusVisible: false"));
  assert.ok(patched.includes("const d = false;"));
  assert.ok(patched.includes("t.ownerDocument.activeElement !== t"));
  assert.throws(() => preserveScrollbarContent(patched), /DOM setup changed/);
});
