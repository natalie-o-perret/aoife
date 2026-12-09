import assert from "node:assert/strict";

export async function installThemeProbe(page) {
  await page.addInitScript(() => {
    const original = window.matchMedia.bind(window);
    const listeners = new Set();
    const media = {
      matches: false,
      addEventListener: (_, listener) => listeners.add(listener),
      removeEventListener: (_, listener) => listeners.delete(listener),
    };
    window.matchMedia = (query) =>
      query.includes("prefers-color-scheme") ? media : original(query);
    window.themeProbe = {
      size: () => listeners.size,
      set: (dark) => {
        media.matches = dark;
        for (const listener of listeners) listener({ matches: dark });
      },
    };
  });
}

export async function rootChecks(page) {
  assert.equal(
    await page.locator(".meridian-ui").getAttribute("data-theme"),
    "light",
  );
  assert.equal(await page.evaluate(() => window.themeProbe.size()), 1);
  await page.evaluate(() => window.themeProbe.set(true));
  await page.waitForFunction(
    () => document.querySelector(".meridian-ui").dataset.theme === "dark",
  );
  await page.getByRole("button", { name: "Toggle root" }).click();
  assert.equal(await page.evaluate(() => window.themeProbe.size()), 0);
  assert.equal(
    await page.evaluate(() =>
      Object.values(window.meridianTest.refs).every((node) => node === null),
    ),
    true,
  );
  await page.getByRole("button", { name: "Toggle root" }).click();
  assert.equal(await page.evaluate(() => window.themeProbe.size()), 1);
  await page.waitForFunction(
    () => document.querySelector(".meridian-ui").dataset.theme === "dark",
  );
  assert.equal(
    await page.locator(".meridian-ui").getAttribute("data-theme"),
    "dark",
  );
}
