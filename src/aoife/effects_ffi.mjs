import { setupRipples } from "./ripple_ffi.mjs";
import { setupScrollTop } from "./scroll_top_ffi.mjs";

export function setupEffects(root, signal) {
  const view = root.ownerDocument.defaultView;
  const owned = (node) => node?.closest?.(".aoife") === root;
  const watched = new Set();
  setupRipples(root, signal);
  setupScrollTop(root, signal);
  const observer = view.IntersectionObserver
    ? new view.IntersectionObserver((entries) => {
        if (signal.aborted) return;
        for (const entry of entries)
          if (entry.isIntersecting) entry.target.dataset.aoifeEntered = "true";
          else if (entry.target.dataset.revealOnce === "false")
            delete entry.target.dataset.aoifeEntered;
      })
    : null;
  root.addEventListener(
    "click",
    (event) => {
      const replay = event.target.closest?.("[data-aoife-replay]");
      if (!replay || !owned(replay) || replay.matches(":disabled")) return;
      const target = root.ownerDocument.getElementById(
        replay.dataset.aoifeReplay,
      );
      if (
        !target ||
        !root.contains(target) ||
        !owned(target) ||
        !target.hasAttribute("data-aoife-reveal")
      )
        return;
      observer?.unobserve(target);
      delete target.dataset.aoifeEntered;
      target.scrollIntoView({ block: "nearest", behavior: "instant" });
      void view.getComputedStyle(target).opacity;
      if (observer) observer.observe(target);
      else target.dataset.aoifeEntered = "true";
    },
    { signal },
  );
  signal.addEventListener(
    "abort",
    () => {
      observer?.disconnect();
      watched.clear();
    },
    { once: true },
  );
  return () => {
    for (const node of watched)
      if (!node.isConnected) {
        observer?.unobserve(node);
        watched.delete(node);
      }
    for (const node of root.querySelectorAll("[data-aoife-reveal]")) {
      if (!owned(node) || !node.dataset?.aoifeReveal || watched.has(node))
        continue;
      watched.add(node);
      if (!observer) node.dataset.aoifeEntered = "true";
      else {
        node.dataset.aoifeRevealReady = "true";
        observer.observe(node);
      }
    }
  };
}
