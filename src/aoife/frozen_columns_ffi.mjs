const marker = "[data-aoife-frozen-columns]";

export function setupFrozenColumns(root, signal) {
  const view = root.ownerDocument.defaultView;
  const marked = new Set();
  const watched = new Set();
  const restore = (cell) => {
    delete cell.dataset.columnFrozen;
    cell.style.removeProperty("--aoife-frozen-offset");
  };
  const sync = () => {
    const current = new Set();
    const targets = new Set();
    const groups = [...root.querySelectorAll(marker)];
    if (root.matches?.(marker)) groups.unshift(root);
    for (const group of groups) {
      if (group.closest(".aoife") !== root) continue;
      const table = group.matches("table")
        ? group
        : group.querySelector("table");
      if (!table?.tHead) continue;
      let config;
      try {
        config = JSON.parse(group.dataset.aoifeFrozenColumns);
      } catch {
        continue;
      }
      if (
        !config ||
        ![config.start, config.end].every(
          (ids) =>
            Array.isArray(ids) && ids.every((id) => typeof id === "string"),
        )
      )
        continue;
      targets.add(table);
      const headers = [...(table.tHead.rows[0]?.cells ?? [])];
      for (const header of headers) targets.add(header);
      const hasStart = headers.some((cell) =>
        config.start.includes(cell.dataset.columnId),
      );
      for (const side of ["start", "end"]) {
        let offset = 0;
        const cells = side === "start" ? headers : [...headers].reverse();
        for (const header of cells) {
          const id = header.dataset.columnId;
          // Keep the selection checkbox beside frozen start columns.
          const selected = id
            ? config[side].includes(id) &&
              (side === "start" || !config.start.includes(id))
            : side === "start" && hasStart;
          if (!selected) continue;
          const value = `${offset}px`;
          for (const row of table.rows) {
            const cell = row.cells[header.cellIndex];
            if (!cell) continue;
            current.add(cell);
            if (cell.dataset.columnFrozen !== side)
              cell.dataset.columnFrozen = side;
            if (cell.style.getPropertyValue("--aoife-frozen-offset") !== value)
              cell.style.setProperty("--aoife-frozen-offset", value);
          }
          offset += header.getBoundingClientRect().width;
        }
      }
    }
    for (const cell of marked) if (!current.has(cell)) restore(cell);
    marked.clear();
    for (const cell of current) marked.add(cell);
    for (const node of watched)
      if (!targets.has(node)) {
        observer?.unobserve(node);
        watched.delete(node);
      }
    for (const node of targets)
      if (!watched.has(node)) {
        observer?.observe(node);
        watched.add(node);
      }
  };
  const observer = view.ResizeObserver ? new view.ResizeObserver(sync) : null;
  view.addEventListener?.("resize", sync, { signal });
  signal.addEventListener(
    "abort",
    () => {
      observer?.disconnect();
      for (const cell of marked) restore(cell);
      marked.clear();
      watched.clear();
    },
    { once: true },
  );
  return sync;
}
