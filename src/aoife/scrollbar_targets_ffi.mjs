export function scrollbarTargets(root, managed) {
  const view = root.ownerDocument.defaultView;
  return [root, ...root.querySelectorAll("*")].filter((element) => {
    if (
      element.closest(".aoife") !== root ||
      element.matches("input, textarea, select, iframe") ||
      element.closest(
        ".monaco-editor, .aoife-rich-text, [contenteditable='true'], .os-scrollbar, .os-size-observer, .os-trinsic-observer",
      ) ||
      element.matches(
        ".aoife-tabs:not([data-orientation='vertical']) > .aoife-tab-list",
      ) ||
      !element.clientWidth ||
      !element.clientHeight
    )
      return false;
    // The engine hides fitting overflow, so keep scrollers we already manage.
    if (managed.has(element)) return true;
    const style = view.getComputedStyle(element);
    return [style.overflowX, style.overflowY].some((value) =>
      /^(auto|scroll)$/.test(value),
    );
  });
}
