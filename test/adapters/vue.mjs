import { nativeChecks } from "../../adapters/vue/test/native-checks.mjs";
import { dialogChecks } from "../../adapters/vue/test/dialog-checks.mjs";
import { tabChecks } from "../../adapters/vue/test/tab-checks.mjs";
import {
  themeChecks,
  trackThemes,
} from "../../adapters/vue/test/theme-checks.mjs";

export async function vueConformance(page, url) {
  await trackThemes(page);
  await page.goto(`${url}/vue-conformance/`);
  await nativeChecks(page);
  await dialogChecks(page);
  await tabChecks(page);
  await themeChecks(page);
}
