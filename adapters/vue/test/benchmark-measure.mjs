export async function measure(page, target, action, touch, expected) {
  const locator = typeof target === "string" ? page.locator(target) : target;
  await locator.evaluate(
    (element, { event, expected }) => {
      window.vueMeasurement = null;
      const count = document.querySelector('[aria-label="Count"]');
      const before = Number(count.textContent);
      element.addEventListener(
        event,
        () => {
          const start = performance.now();
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              const dialog = document.querySelector("dialog");
              const active = document.activeElement;
              let passed;
              if (expected === "count")
                passed = Number(count.textContent) === before + 1;
              else if (expected === "open")
                passed = dialog.open && dialog.contains(active);
              else if (expected === "close")
                passed = !dialog.open && active.textContent === "Open dialog";
              else
                passed =
                  active.id === expected &&
                  active.getAttribute("aria-selected") === "true";
              window.vueMeasurement = {
                duration: performance.now() - start,
                passed,
              };
            }),
          );
        },
        { once: true, capture: true },
      );
    },
    { event: action === "click" ? "click" : "keydown", expected },
  );
  if (action !== "click") await locator.press(action);
  else if (touch) await locator.tap();
  else await locator.click();
  await page.waitForFunction(() => window.vueMeasurement !== null);
  const sample = await page.evaluate(() => window.vueMeasurement);
  if (!sample.passed) throw Error(`${expected}: update or focus failed`);
  return sample.duration;
}
