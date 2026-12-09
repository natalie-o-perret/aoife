import { reactConformance } from "./react.mjs";
import { vueConformance } from "./vue.mjs";
import { angularConformance } from "./angular.mjs";
import { reagentControls } from "../../adapters/reagent/test/controls.mjs";

export async function conformance(page, name, url) {
  const checks = {
    react: reactConformance,
    vue: vueConformance,
    angular: angularConformance,
  };
  if (checks[name]) await checks[name](page, url);
  if (name.startsWith("reagent")) {
    await page.goto(`${url}/${name}-conformance/`);
    await reagentControls(page);
  }
}
