import assert from "node:assert/strict";

export async function trackThemes(page) {
  await page.addInitScript(() => {
    window.themeSubscriptions = 0;
    const match = window.matchMedia.bind(window);
    window.matchMedia = (query) => {
      const media = match(query);
      if (query !== "(prefers-color-scheme: dark)") return media;
      const add = media.addEventListener.bind(media);
      const remove = media.removeEventListener.bind(media);
      media.addEventListener = (type, ...args) => {
        if (type === "change") window.themeSubscriptions++;
        add(type, ...args);
      };
      media.removeEventListener = (type, ...args) => {
        if (type === "change") window.themeSubscriptions--;
        remove(type, ...args);
      };
      return media;
    };
  });
}

export async function themeChecks(page) {
  assert.equal(await page.evaluate(() => window.themeSubscriptions), 1);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForFunction(
    () => document.querySelector(".aoife").dataset.theme === "dark",
  );
  await page.evaluate(() => (window.vueAppearance.theme = "light"));
  assert.equal(await page.evaluate(() => window.themeSubscriptions), 0);
  await page.evaluate(() => (window.vueAppearance.theme = "system"));
  assert.equal(await page.evaluate(() => window.themeSubscriptions), 1);
  await page.evaluate(() => window.unmountVue());
  assert.equal(await page.evaluate(() => window.themeSubscriptions), 0);
  assert.equal(await page.locator(":modal").count(), 0);
}
