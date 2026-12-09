import assert from "node:assert/strict";

export async function watchTheme(page) {
  await page.addInitScript(() => {
    const original = window.matchMedia.bind(window);
    window.themeListeners = 0;
    window.matchMedia = (query) => {
      const media = original(query);
      if (query !== "(prefers-color-scheme: dark)") return media;
      const add = media.addEventListener.bind(media);
      const remove = media.removeEventListener.bind(media);
      media.addEventListener = (...args) => {
        if (args[0] === "change") window.themeListeners++;
        return add(...args);
      };
      media.removeEventListener = (...args) => {
        if (args[0] === "change") window.themeListeners--;
        return remove(...args);
      };
      return media;
    };
  });
}

export async function lifecycle(page) {
  const root = page.locator("[meridianRoot]");
  await page.waitForFunction(() => window.themeListeners === 1);
  assert.equal(await root.getAttribute("data-style"), "fantasy");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForFunction(
    () => document.querySelector(".meridian-ui").dataset.theme === "dark",
  );
  await page.getByRole("button", { name: "Toggle system" }).click();
  await page.waitForFunction(() => window.themeListeners === 0);
  assert.equal(await root.getAttribute("data-theme"), "light");
  await page.getByRole("button", { name: "Toggle system" }).click();
  await page.waitForFunction(() => window.themeListeners === 1);
  await page.getByRole("button", { name: "Toggle fixture" }).click();
  await page.waitForFunction(() => window.themeListeners === 0);
  await page.getByRole("button", { name: "Toggle fixture" }).click();
  await page.waitForFunction(() => window.themeListeners === 1);
  assert.equal(await root.getAttribute("data-theme"), "dark");
  assert.ok(await page.getByRole("alert").count());
  assert.equal(
    await page.getByRole("button", { name: "Submit" }).getAttribute("type"),
    "submit",
  );
  assert.equal(
    await page.getByRole("button", { name: "Reset" }).getAttribute("type"),
    "reset",
  );
  assert.equal(
    await page.getByRole("button", { name: "Unavailable" }).isDisabled(),
    true,
  );
  assert.ok(await page.locator(".icon-button").count());
  assert.ok(await page.locator(".text-button").count());
}
