import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("release packages declare MIT and include its complete licence text", async () => {
  const licence = await readFile("LICENSE", "utf8");
  assert.match(licence, /^MIT License\n/);
  const root = JSON.parse(await readFile("package.json", "utf8"));
  const lock = JSON.parse(await readFile("package-lock.json", "utf8"));
  assert.match(await readFile("gleam.toml", "utf8"), /^licences = \["MIT"\]$/m);
  for (const directory of root.workspaces) {
    const pkg = JSON.parse(await readFile(`${directory}/package.json`, "utf8"));
    assert.equal(pkg.license, "MIT", pkg.name);
    assert.equal(lock.packages[directory].license, "MIT", pkg.name);
    assert.equal(await readFile(`${directory}/dist/LICENSE`, "utf8"), licence);
  }
  const packages = JSON.parse(
    execFileSync("npm", ["pack", "--workspaces", "--dry-run", "--json"], {
      encoding: "utf8",
      maxBuffer: 4 * 1024 * 1024,
    }),
  );
  assert.equal(packages.length, 4);
  for (const pkg of packages)
    assert.ok(
      pkg.files.some((file) => file.path === "dist/LICENSE"),
      `${pkg.name}: the published tarball must include the MIT licence`,
    );
});
