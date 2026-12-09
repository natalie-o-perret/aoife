import { setupTooltips } from "@meridian-ui/core/runtime/meridian_ui/meridian_ui/tooltip_ffi.mjs";
import { setupWidgets } from "@meridian-ui/core/runtime/meridian_ui/meridian_ui/widgets_ffi.mjs";
import { widgetAttributes } from "@meridian-ui/core/runtime/meridian_ui/meridian_ui/browser_ffi.mjs";

export function viewLifecycle(host) {
  let roots = new Map();
  let active = true;
  let syncing = false;
  const sync = () => {
    if (!active || syncing) return;
    syncing = true;
    try {
      const next = new Set(
        [...host.querySelectorAll(".meridian-ui")].filter((root) => {
          const parent = root.parentElement.closest(".meridian-ui");
          return !parent || (parent !== host && !host.contains(parent));
        }),
      );
      if (host.matches(".meridian-ui")) next.add(host);
      for (const [root, entry] of roots) {
        if (!next.has(root)) {
          entry.dispose();
          roots.delete(root);
        }
      }
      for (const root of next) {
        if (!roots.has(root)) {
          const controller =
            new host.ownerDocument.defaultView.AbortController();
          const stop = setupTooltips(root, controller.signal);
          const sync = setupWidgets(root, controller.signal);
          roots.set(root, {
            sync,
            dispose() {
              controller.abort();
              stop();
            },
          });
        }
        roots.get(root).sync();
      }
    } finally {
      syncing = false;
    }
  };
  const observer = new host.ownerDocument.defaultView.MutationObserver(
    (records) => {
      if (
        records.some(
          (record) =>
            record.type === "childList" ||
            record.oldValue !==
              record.target.getAttribute(record.attributeName),
        )
      )
        sync();
    },
  );
  observer.observe(host, {
    subtree: true,
    childList: true,
    attributeFilter: widgetAttributes,
    attributeOldValue: true,
  });
  // Widget setup can emit messages, so let the caller receive its view first.
  queueMicrotask(sync);
  return {
    sync,
    dispose() {
      active = false;
      observer.disconnect();
      for (const entry of roots.values()) entry.dispose();
      roots.clear();
    },
  };
}
