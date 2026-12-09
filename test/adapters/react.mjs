import { nativeChecks } from "../../adapters/react/test/native-checks.mjs";
import { dialogChecks } from "../../adapters/react/test/dialog-checks.mjs";
import { tabsChecks } from "../../adapters/react/test/tabs-checks.mjs";
import {
  installThemeProbe,
  rootChecks,
} from "../../adapters/react/test/root-checks.mjs";

export async function reactConformance(page, url) {
  await installThemeProbe(page);
  for (const check of [nativeChecks, dialogChecks, tabsChecks, rootChecks]) {
    await page.goto(`${url}/react-conformance/`);
    await page.getByRole("button", { name: "Toggle root" }).waitFor();
    await check(page);
  }
}
