import {
  lifecycle,
  watchTheme,
} from "../../adapters/angular/test/lifecycle.mjs";
import { controlled } from "../../adapters/angular/test/controlled.mjs";
import { forms } from "../../adapters/angular/test/forms.mjs";

export async function angularConformance(page, url) {
  await watchTheme(page);
  await page.goto(`${url}/angular-conformance/`);
  await page.getByRole("button", { name: "Toggle fixture" }).waitFor();
  await lifecycle(page);
  await forms(page);
  await controlled(page);
}
