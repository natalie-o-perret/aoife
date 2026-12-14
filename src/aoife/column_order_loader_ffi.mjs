export function setupColumnOrder(root, signal) {
  let sync;
  let loading;
  return () => {
    sync?.();
    if (
      loading ||
      !(
        root.matches?.(
          '[data-aoife-column-order="true"], [data-aoife-frozen-columns]',
        ) ||
        root.querySelector?.(
          '[data-aoife-column-order="true"], [data-aoife-frozen-columns]',
        )
      )
    )
      return loading;
    loading = import("./column_order_ffi.mjs")
      .then(({ setupColumnOrder }) => {
        if (signal.aborted) return;
        sync = setupColumnOrder(root, signal);
        sync();
      })
      .catch((error) => {
        root.ownerDocument.defaultView.console.error(
          "Could not load column dragging",
          error,
        );
      });
    return loading;
  };
}
