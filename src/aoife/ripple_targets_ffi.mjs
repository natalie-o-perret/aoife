const automatic = [
  "button",
  "a[href]",
  "summary",
  "[role='button']",
  "[role^='menuitem']",
  "[role='tab']",
  "[role='option']",
  "[role='treeitem']",
  ".aoife-select-choice",
  ".selection-checkbox",
  ".aoife-radio-field",
  ".aoife-switch",
  ".aoife-rating-choice",
  "[data-aoife-ripple]:not(input, img)",
].join(",");

export function rippleTarget(target, root) {
  const control = target.closest?.(
    root.dataset.aoifeRipples === "true" ? automatic : "[data-aoife-ripple]",
  );
  if (
    !control ||
    control.closest(".aoife") !== root ||
    control.matches(":disabled, [aria-disabled='true'], input, img") ||
    control.querySelector(":scope > input:disabled")
  )
    return;
  if (control.matches(".aoife-select-choice"))
    return control.querySelector(":scope > span");
  if (control.matches(".selection-checkbox"))
    return control.querySelector(".checkbox-mark");
  if (control.matches(".aoife-switch"))
    return control.querySelector(".aoife-switch-track");
  if (control.matches("[role='treeitem']"))
    return control.querySelector(":scope > .aoife-tree-row") ?? control;
  return control;
}
