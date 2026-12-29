import { OverlayScrollbars } from "./internal/vendor/scrollbars/scrollbars.mjs";
import styles from "./internal/vendor/scrollbars/styles.mjs";

const pageKey = Symbol.for("aoife.pageScrollbars");

export function updatePageScrollbars(doc) {
  doc[pageKey]?.instance.update();
}

export function attachScrollbar(element) {
  const doc = element.ownerDocument;
  if (!doc.querySelector("style[data-aoife-scrollbars]")) {
    const style = doc.createElement("style");
    style.dataset.aoifeScrollbars = "";
    style.textContent = `@layer aoife-scrollbars { ${styles} }`;
    doc.head.append(style);
  }
  const computed = doc.defaultView.getComputedStyle(element);
  const page = element === doc.body;
  const overflow = (value) =>
    /^(auto|scroll)$/.test(value) ? "scroll" : "hidden";
  return OverlayScrollbars(
    {
      target: element,
      elements: { viewport: element, padding: false, content: false },
      cancel: { body: false },
    },
    {
      overflow: page
        ? { x: "scroll", y: "scroll" }
        : {
            x: overflow(computed.overflowX),
            y: overflow(computed.overflowY),
          },
      scrollbars: {
        theme: "aoife-scrollbar",
        autoHide: "never",
        dragScroll: true,
        clickScroll: "instant",
        pointers: ["mouse", "pen"],
      },
    },
  );
}

export function retainPageScrollbars(root) {
  const doc = root.ownerDocument;
  if (!doc.documentElement.classList.contains("aoife-page")) return () => {};
  // Separate adapter bundles share ownership of the one document scrollbar.
  const page = (doc[pageKey] ??= {
    users: 0,
    instance: attachScrollbar(doc.body),
  });
  page.users++;
  return () => {
    if (--page.users === 0) {
      page.instance.destroy();
      delete doc[pageKey];
    }
  };
}
