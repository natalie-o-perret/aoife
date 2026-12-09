import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";

test("all adapters distribute the canonical stylesheet and font unchanged", async () => {
  for (const name of [
    "meridian-ui.css",
    "fonts/manrope-latin-variable.woff2",
    "fonts/OFL.txt",
  ]) {
    const [source, packaged] = await Promise.all([
      readFile(`priv/${name}`),
      readFile(`packages/core/dist/${name}`),
    ]);
    assert.equal(
      createHash("sha256").update(packaged).digest("hex"),
      createHash("sha256").update(source).digest("hex"),
      name,
    );
  }
});
