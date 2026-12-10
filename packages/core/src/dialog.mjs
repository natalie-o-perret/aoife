import { setupDialogDrag } from "../../../src/aoife/dialog_drag_ffi.mjs";
import { sizeDialog, watchViewport } from "../../../src/aoife/overlays_ffi.mjs";

const dragging = new WeakMap();

export function syncDialog(element, open) {
  if (open && element.isConnected && !element.open) element.showModal();
  else if (!open && element.open) element.close();
  if (!open) dragging.get(element)?.();
  const view = element.ownerDocument?.defaultView;
  if (!open || !element.open || !view || dragging.has(element)) return;
  const controller = new view.AbortController();
  const dispose = () => {
    controller.abort();
    element.style.translate = "";
    dragging.delete(element);
  };
  dragging.set(element, dispose);
  const resize = () => sizeDialog(element, view);
  resize();
  watchViewport(view, resize, controller.signal);
  setupDialogDrag(element, controller.signal);
  element.addEventListener(
    "close",
    () => {
      if (!element.open) dispose();
    },
    { signal: controller.signal },
  );
}
