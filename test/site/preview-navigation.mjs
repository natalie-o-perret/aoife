export function previewFrame(page) {
  const frame = page.frame({ url: /\/preview\.html(?:\?|$)/ });
  if (!frame) throw new Error("Preview frame is not attached after readiness");
  return frame;
}

export async function openPreview(page, id) {
  await page.evaluate((id) => {
    location.hash = `#/components/${id}`;
  }, id);
  await page.waitForURL(new RegExp(`#/[a-z]+/components/${id}$`), {
    timeout: 5000,
  });
  const iframe = page.locator(`iframe[data-ready="${id}"]`);
  await iframe.waitFor({ state: "visible", timeout: 5000 });
  return previewFrame(page);
}
