import assert from "node:assert/strict";
import { test } from "node:test";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, rm } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

const run = promisify(execFile);

test("the packed ESM package contains declarations and renders outside its source tree", async () => {
  const directory = await mkdtemp(
    fileURLToPath(new URL(".package-", import.meta.url)),
  );
  try {
    const repository = fileURLToPath(new URL("../../../", import.meta.url));
    const { stdout } = await run(
      "npm",
      [
        "pack",
        "./adapters/react",
        "--json",
        "--ignore-scripts",
        "--pack-destination",
        directory,
      ],
      { cwd: repository },
    );
    const [packed] = JSON.parse(stdout);
    assert.ok(packed.files.some((file) => file.path === "dist/index.d.ts"));
    assert.ok(packed.files.every((file) => !file.path.startsWith("src/")));
    await run("tar", [
      "-xzf",
      resolve(directory, packed.filename),
      "-C",
      directory,
    ]);
    const ui = await import(
      pathToFileURL(resolve(directory, "package/dist/index.js"))
    );
    assert.deepEqual(Object.keys(ui).sort(), [
      "Badge",
      "Button",
      "Card",
      "Dialog",
      "Input",
      "Message",
      "Root",
      "Select",
      "Tabs",
      "Textarea",
    ]);
    assert.match(
      renderToString(createElement(ui.Root, null, "Packed")),
      /meridian-ui/,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
