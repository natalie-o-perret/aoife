import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Pages deploy accepts a successful build when manual verification is skipped", async () => {
  const workflow = await readFile(".github/workflows/pages.yml", "utf8");
  const deploy = workflow.split("\n  deploy:\n")[1];
  assert.ok(deploy, "Pages deployment job exists");
  assert.match(deploy, /needs: build/);
  assert.match(
    deploy,
    /if: \$\{\{ !cancelled\(\) && needs\.build\.result == 'success' \}\}/,
  );
});
