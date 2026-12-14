import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";

test("packed adapters install, import, render and typecheck outside the workspaces", async (t) => {
  await mkdir("test-results", { recursive: true });
  const directory = await mkdtemp(resolve("test-results/consumer-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  execFileSync(process.execPath, ["scripts/check-package-versions.mjs"]);
  const tarballs = resolve("test-results/packages");
  await mkdir(tarballs, { recursive: true });
  const packages = JSON.parse(
    execFileSync(
      "npm",
      ["pack", "--workspaces", "--json", "--pack-destination", tarballs],
      { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 },
    ),
  );
  assert.equal(packages.length, 4);
  const core = packages.find((pkg) => pkg.name === "@aoife/core");
  for (const asset of [
    "devicon.css",
    "devicon/fsharp.svg",
    "devicon/kotlin.svg",
    "NOTICES.md",
  ])
    assert.ok(
      core.files.some((file) => file.path === `dist/icon-packs/${asset}`),
      asset,
    );
  assert.ok(
    packages
      .find((pkg) => pkg.name === "@aoife/core")
      .files.some((file) => file.path === "dist/ICON-NOTICES.md"),
  );
  for (const pkg of packages) {
    assert.ok(pkg.files.some((file) => file.path === "dist/index.d.ts"));
    assert.ok(pkg.files.every((file) => !file.path.startsWith("src/")));
    assert.ok(
      pkg.files.every(
        (file) =>
          !file.path.startsWith("dist/runtime/") || file.path.endsWith(".mjs"),
      ),
      "npm runtime must not contain Erlang files or compiler caches",
    );
  }
  const dependencies = Object.fromEntries(
    packages.map((pkg) => [pkg.name, `file:${join(tarballs, pkg.filename)}`]),
  );
  const root = JSON.parse(await readFile("package.json", "utf8"));
  for (const name of [
    "react",
    "react-dom",
    "vue",
    "@angular/core",
    "@angular/common",
    "@angular/forms",
    "@angular/compiler",
    "rxjs",
    "@types/react",
    "@types/react-dom",
  ])
    dependencies[name] = root.devDependencies[name];
  await writeFile(
    join(directory, "package.json"),
    JSON.stringify({ private: true, type: "module", dependencies }),
  );
  execFileSync(
    "npm",
    [
      "install",
      "--ignore-scripts",
      "--prefer-offline",
      "--no-audit",
      "--no-fund",
      "--no-package-lock",
    ],
    { cwd: directory, encoding: "utf8" },
  );
  for (const name of ["consumer.mjs", "consumer.tsx"])
    await cp(`test/adapters/${name}`, join(directory, name));
  const output = execFileSync(process.execPath, ["consumer.mjs"], {
    cwd: directory,
    encoding: "utf8",
  });
  assert.match(
    output,
    /packed consumers: core, React SSR, Vue SSR, Angular imports/,
  );
  execFileSync(
    process.execPath,
    [
      resolve("node_modules/typescript/bin/tsc"),
      "--noEmit",
      "--strict",
      "--skipLibCheck",
      "--moduleResolution",
      "bundler",
      "--module",
      "esnext",
      "--jsx",
      "react-jsx",
      "--target",
      "es2022",
      "consumer.tsx",
    ],
    { cwd: directory, encoding: "utf8" },
  );
});
