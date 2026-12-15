export function syncTableEmpty(root) {
  for (const message of root.querySelectorAll(
    '[data-aoife-table-empty="true"]',
  )) {
    if (message.closest(".aoife") !== root) continue;
    const owner = message.closest("[data-aoife-table-empty-message]");
    const text =
      owner?.closest(".aoife") === root
        ? owner.dataset.aoifeTableEmptyMessage
        : "No data";
    if (message.textContent !== text) message.textContent = text;
  }
}
