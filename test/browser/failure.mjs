export async function reportFailure(page, path, error) {
  console.error(error);
  let deadline;
  try {
    await Promise.race([
      page.screenshot({
        path,
        fullPage: true,
        animations: "disabled",
        timeout: 5000,
      }),
      new Promise((_, reject) => {
        deadline = setTimeout(
          () => reject(new Error("Screenshot exceeded 5 seconds")),
          5000,
        );
      }),
    ]);
  } catch (failure) {
    console.error(`Screenshot unavailable: ${failure.message}`);
  } finally {
    clearTimeout(deadline);
  }
}
