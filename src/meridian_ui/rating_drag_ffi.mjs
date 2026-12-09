// Slide across rating stars with a mouse, pen or finger to pick a score.
// Radios stay native: the drag clicks the one under the pointer.
export function setupRatingDrag(root, signal) {
  const doc = root.ownerDocument;
  let drag;
  const clamp = (value, low, high) =>
    Math.min(Math.max(value, low + 1), high - 1);
  // Narrow ratings wrap, so follow both axes inside the options box.
  const choose = (options, x, y) => {
    const bounds = options.getBoundingClientRect();
    const point = doc.elementFromPoint(
      clamp(x, bounds.left, bounds.right),
      clamp(y, bounds.top, bounds.bottom),
    );
    const input = point
      ?.closest(".meridian-rating-choice")
      ?.querySelector('input[type="radio"]');
    if (!input || input.disabled || !options.contains(input)) return;
    if (!input.checked) input.click();
    input.focus({ preventScroll: true });
  };
  root.addEventListener(
    "pointerdown",
    (event) => {
      const options = event.target.closest?.(".meridian-rating-options");
      if (
        !options ||
        options.closest(".meridian-ui") !== root ||
        event.button !== 0 ||
        !event.isPrimary
      )
        return;
      drag = {
        options,
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        moved: false,
      };
    },
    { signal },
  );
  doc.addEventListener(
    "pointermove",
    (event) => {
      if (drag?.id !== event.pointerId || !drag.options.isConnected) return;
      // A small threshold keeps ordinary taps and clicks native.
      if (
        !drag.moved &&
        Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4
      )
        return;
      if (!drag.moved) {
        drag.moved = true;
        // Capturing also stops the release from clicking another label.
        drag.options.setPointerCapture?.(drag.id);
      }
      choose(drag.options, event.clientX, event.clientY);
    },
    { signal },
  );
  const stop = (event) => {
    if (drag?.id !== event.pointerId) return;
    if (drag.options.hasPointerCapture?.(drag.id))
      drag.options.releasePointerCapture(drag.id);
    drag = undefined;
  };
  doc.addEventListener("pointerup", stop, { signal });
  doc.addEventListener("pointercancel", stop, { signal });
}
