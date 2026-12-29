import { setupAutocompletes } from "../../../src/aoife/autocomplete_ffi.mjs";

export function mountSelect(element) {
  const root = element.closest(".aoife");
  const view = element.ownerDocument.defaultView;
  if (!root || view.CSS.supports("appearance", "base-select"))
    return { update() {}, dispose() {} };
  const controller = new view.AbortController();
  const update = setupAutocompletes(root, controller.signal, element);
  const observer = new view.MutationObserver(update);
  observer.observe(element, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: [
      "disabled",
      "hidden",
      "multiple",
      "size",
      "label",
      "value",
      "selected",
    ],
  });
  for (
    let parent = element.parentElement;
    parent;
    parent = parent.parentElement
  )
    observer.observe(parent, {
      attributes: true,
      attributeFilter: ["disabled", "hidden", "inert"],
    });
  update();
  return {
    update,
    dispose() {
      observer.disconnect();
      controller.abort();
    },
  };
}
