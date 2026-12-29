import { scrollbarTargets } from "./scrollbar_targets_ffi.mjs";

export function mountScrollbars(root) {
  const view = root.ownerDocument.defaultView;
  if (!view.CSS?.supports?.("-moz-appearance", "none")) return { dispose() {} };
  const controller = new view.AbortController();
  const { signal } = controller;
  const forced = view.matchMedia("(forced-colors: active)");
  const pointer = view.matchMedia("(any-hover: hover) and (any-pointer: fine)");
  const instances = new Map();
  let engine;
  let loading;
  let frame;
  let releasePage;
  const clear = () => {
    for (const instance of instances.values()) instance.destroy();
    instances.clear();
    releasePage?.();
    releasePage = undefined;
  };
  const update = () => {
    frame = undefined;
    if (signal.aborted) return;
    if (forced.matches || !pointer.matches) return clear();
    if (!engine) {
      loading ??= import("./scrollbars_ffi.mjs")
        .then((module) => {
          engine = module;
          schedule();
        })
        .catch((error) =>
          view.console.error("Could not load Aoife scrollbars", error),
        );
      return;
    }
    releasePage ??= engine.retainPageScrollbars(root);
    engine.updatePageScrollbars(root.ownerDocument);
    const targets = new Set(scrollbarTargets(root, instances));
    for (const [element, instance] of instances) {
      const { scrollbarVertical, scrollbarHorizontal } = instance.elements();
      if (
        !targets.has(element) ||
        !scrollbarVertical.scrollbar.isConnected ||
        !scrollbarHorizontal.scrollbar.isConnected
      ) {
        instance.destroy();
        instances.delete(element);
      }
    }
    for (const element of targets)
      if (!instances.has(element))
        instances.set(element, engine.attachScrollbar(element));
      else instances.get(element).update();
  };
  const schedule = () => {
    if (!signal.aborted && frame === undefined)
      frame = view.requestAnimationFrame(update);
  };
  const observer = new view.MutationObserver((records) => {
    if (
      records.some(
        (record) =>
          !record.target.closest?.(
            ".os-scrollbar, .os-size-observer, .os-trinsic-observer, .monaco-editor",
          ),
      )
    )
      schedule();
  });
  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "style", "hidden", "open", "dir"],
  });
  observer.observe(root.ownerDocument.documentElement, {
    attributes: true,
    attributeFilter: ["dir"],
  });
  const resize = new view.ResizeObserver(schedule);
  resize.observe(root);
  for (const media of [forced, pointer])
    media.addEventListener("change", schedule, { signal });
  root.addEventListener("toggle", schedule, { signal, capture: true });
  schedule();
  return {
    dispose() {
      controller.abort();
      observer.disconnect();
      resize.disconnect();
      if (frame !== undefined) view.cancelAnimationFrame(frame);
      clear();
    },
  };
}
