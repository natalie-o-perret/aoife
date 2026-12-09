import { execFileSync } from "node:child_process";
import { cp, mkdir } from "node:fs/promises";

const cwd = "adapters/reagent";
for (const [name, alias] of [
  ["reagent", "dev"],
  ["reagent2", "dev:reagent2"],
]) {
  execFileSync(
    "clojure",
    [
      "-Srepro",
      `-M:${alias}`,
      "-m",
      "shadow.cljs.devtools.cli",
      "release",
      "example",
      "browser-test",
      "test",
    ],
    { cwd, stdio: "inherit" },
  );
  execFileSync(process.execPath, ["dist/test.cjs"], { cwd, stdio: "inherit" });
  const directory = `${cwd}/dist/${name}`;
  await mkdir(directory, { recursive: true });
  await cp("examples/adapters/reagent/dist/main.js", `${directory}/main.js`);
  await cp(`${cwd}/dist/browser/main.js`, `${directory}/controls.js`);
}
