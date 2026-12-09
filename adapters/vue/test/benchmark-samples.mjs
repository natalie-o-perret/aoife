import { measure } from "./benchmark-measure.mjs";

export async function samples(page, touch) {
  const result = { increment: [], tabs: [], open: [], close: [] };
  for (let index = 0; index < 31; index++) {
    result.increment.push(
      await measure(page, "button.primary-button", "click", touch, "count"),
    );
    const active = '[role="tab"][aria-selected="true"]';
    await page.locator(active).focus();
    const key = index % 2 ? "Home" : "End";
    const destination = `example-tabs-tab-${index % 2 ? "first" : "second"}`;
    result.tabs.push(await measure(page, active, key, touch, destination));
    const opener = page.getByRole("button", {
      name: "Open dialog",
      exact: true,
    });
    await opener.focus();
    result.open.push(await measure(page, opener, "click", touch, "open"));
    result.close.push(
      await measure(
        page,
        '[aria-label="Close Example dialog"]',
        "click",
        touch,
        "close",
      ),
    );
  }
  return result;
}
