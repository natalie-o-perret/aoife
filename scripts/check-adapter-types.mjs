import { execFileSync } from "node:child_process";
import "./build-adapters.mjs";

const run = (binary, args) =>
  execFileSync(`node_modules/.bin/${binary}`, args, { stdio: "inherit" });
run("tsc", [
  "--noEmit",
  "--jsx",
  "react-jsx",
  "--module",
  "nodenext",
  "--moduleResolution",
  "nodenext",
  "--strict",
  "--skipLibCheck",
  "--target",
  "ES2022",
  "adapters/react/test/consumer.tsx",
  "adapters/react/test/fixture.tsx",
]);
for (const name of ["vue", "angular"])
  run(name === "angular" ? "ngc" : "tsc", [
    "-p",
    `adapters/${name}/test/tsconfig.json`,
  ]);
for (const name of ["react", "vue", "angular"])
  run(name === "angular" ? "ngc" : "tsc", [
    "-p",
    `examples/adapters/${name}/tsconfig.json`,
  ]);
