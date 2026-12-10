// Drag a dialog by its header. The offset is a CSS translate, so overlay
// placement keeps owning left/top, and closing the dialog resets it.
export function setupDialogDrag(root, signal) {
  const doc = root.ownerDocument;
  const view = doc.defaultView;
  const desktop = view.matchMedia("(min-width: 801px) and (pointer: fine)");
  let drag;
  const offset = (dialog) =>
    (dialog.style.translate || "0px 0px")
      .split(" ")
      .map((value) => parseFloat(value) || 0);
  root.addEventListener(
    "pointerdown",
    (event) => {
      const header = event.target.closest?.(".meridian-dialog-header");
      const dialog = header?.closest("dialog.meridian-dialog[open]");
      if (
        !dialog ||
        event.defaultPrevented ||
        dialog.classList.contains("meridian-drawer") ||
        (dialog !== root &&
          dialog.parentElement?.closest(".meridian-ui") !== root) ||
        !desktop.matches ||
        event.button !== 0 ||
        !event.isPrimary ||
        event.target.closest("button, a, input, select, textarea")
      )
        return;
      const [x, y] = offset(dialog);
      const scale =
        dialog.getBoundingClientRect().width / dialog.offsetWidth || 1;
      drag = {
        dialog,
        header,
        id: event.pointerId,
        scale,
        x: event.clientX - x * scale,
        y: event.clientY - y * scale,
      };
      header.setPointerCapture?.(event.pointerId);
      event.preventDefault();
    },
    { signal },
  );
  doc.addEventListener(
    "pointermove",
    (event) => {
      if (drag?.id !== event.pointerId || !drag.dialog.isConnected) return;
      const { dialog } = drag;
      const [x, y] = offset(dialog);
      const box = dialog.getBoundingClientRect();
      // Keep the whole dialog on screen so its header stays reachable.
      const left = box.left - x * drag.scale;
      const top = box.top - y * drag.scale;
      const nextX = Math.min(
        Math.max(event.clientX - drag.x, -left),
        view.innerWidth - left - box.width,
      );
      const nextY = Math.min(
        Math.max(event.clientY - drag.y, -top),
        view.innerHeight - top - box.height,
      );
      dialog.style.translate = `${nextX / drag.scale}px ${nextY / drag.scale}px`;
    },
    { signal },
  );
  const stop = (event) => {
    if (!drag || (event && drag.id !== event.pointerId)) return;
    if (drag.header.hasPointerCapture?.(drag.id))
      drag.header.releasePointerCapture(drag.id);
    drag = undefined;
  };
  doc.addEventListener("pointerup", stop, { signal });
  doc.addEventListener("pointercancel", stop, { signal });
  signal.addEventListener("abort", () => stop(), { once: true });
  // `close` doesn't bubble, so listen while it passes down.
  root.addEventListener(
    "close",
    (event) => {
      if (event.target.matches?.(".meridian-dialog") && !event.target.open) {
        event.target.style.translate = "";
        if (drag?.dialog === event.target) stop();
      }
    },
    { capture: true, signal },
  );
}
