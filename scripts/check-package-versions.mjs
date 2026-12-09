import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";

const root = JSON.parse(await readFile("package.json", "utf8"));
const lock = JSON.parse(await readFile("package-lock.json", "utf8"));
const gleam = await readFile("gleam.toml", "utf8");
const version = /^version = "([^"]+)"$/m.exec(gleam)?.[1];
assert.match(version, /^\d+\.\d+\.\d+(?:-[\w.-]+)?$/);
const publish = process.argv.includes("--publish");
if (publish)
  assert.ok(
    (await readdir(".")).some((name) => /^LICEN[CS]E(?:\.|$)/i.test(name)),
    "Choose and add the root licence before publishing",
  );
for (const directory of root.workspaces) {
  const pkg = JSON.parse(await readFile(`${directory}/package.json`, "utf8"));
  assert.equal(
    pkg.version,
    version,
    `${pkg.name}: npm and Gleam versions must match`,
  );
  assert.equal(
    lock.packages[directory].version,
    version,
    `${pkg.name}: update the lockfile`,
  );
  if (pkg.name !== "@meridian-ui/core")
    assert.equal(
      pkg.dependencies["@meridian-ui/core"],
      version,
      `${pkg.name}: pin matching Core assets`,
    );
  if (publish)
    assert.ok(
      pkg.license && pkg.license !== "UNLICENSED",
      `${pkg.name}: choose an explicit licence`,
    );
}
console.log(`All four npm packages and Gleam source use ${version}`);
