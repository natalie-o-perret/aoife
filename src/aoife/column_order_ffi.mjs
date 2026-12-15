import { setupFrozenColumns } from "./frozen_columns_ffi.mjs";
import { columnDragPreview } from "./column_drag_preview_ffi.mjs";

const selector = "thead th[data-column-id]";
const shortcuts = "Alt+Shift+ArrowLeft Alt+Shift+ArrowRight";
const description = "Drag to reorder columns, or use Alt+Shift+Left/Right.";

export function setupColumnOrder(root, signal) {
  const doc = root.ownerDocument;
  const view = doc.defaultView;
  const enhanced = new Map();
  const syncFrozen = setupFrozenColumns(root, signal);
  let drag = null;
  let keyboardFocus = null;
  let suppressed = null;
  let frame;
  const headers = (table) =>
    [...(table.tHead?.rows[0]?.cells ?? [])].filter((cell) =>
      cell.hasAttribute("data-column-id"),
    );
  const owner = (header) => {
    const table = header?.closest("table");
    const group = table?.closest('[data-aoife-column-order="true"]');
    if (
      !group ||
      group.closest(".aoife") !== root ||
      (group !== table && group.querySelector("table") !== table)
    )
      return null;
    const cells = headers(table);
    const ids = cells.map((cell) => cell.dataset.columnId);
    return ids.every(Boolean) && new Set(ids).size === ids.length
      ? { table, group, cells }
      : null;
  };
  const emit = (group, id, position) =>
    group.dispatchEvent(
      new view.CustomEvent("aoife-column-reorder", {
        bubbles: true,
        detail: { id, position },
      }),
    );
  const clearTarget = () => {
    if (drag?.target) delete drag.target.dataset.columnDrop;
    if (drag) drag.target = null;
  };
  const stop = () => {
    if (!drag) return null;
    const state = drag;
    clearTarget();
    drag = null;
    view.cancelAnimationFrame(frame);
    state.preview?.remove();
    for (const cell of state.cells) delete cell.dataset.columnDragging;
    if (state.started) suppressed = state.header;
    if (state.header.hasPointerCapture?.(state.pointerId))
      state.header.releasePointerCapture(state.pointerId);
    return state;
  };
  const target = () => {
    clearTarget();
    if (!owner(drag.header)) return;
    const cell = doc.elementFromPoint(drag.x, drag.y)?.closest(selector);
    if (!cell || cell.closest("table") !== drag.table) return;
    const index = headers(drag.table).indexOf(cell);
    if (index < 0 || cell === drag.header) return;
    if (cell.dataset.columnFrozen !== drag.header.dataset.columnFrozen) return;
    drag.target = cell;
    drag.position = index;
    cell.dataset.columnDrop = index < drag.index ? "before" : "after";
  };
  const tick = () => {
    if (!drag?.started) return;
    const scroll = drag.table.closest(".aoife-table-scroll");
    if (scroll) {
      const box = scroll.getBoundingClientRect();
      const dx =
        drag.x < box.left + 24 ? -12 : drag.x > box.right - 24 ? 12 : 0;
      if (dx) scroll.scrollBy(dx, 0);
    }
    target();
    frame = view.requestAnimationFrame(tick);
  };
  root.addEventListener(
    "pointerdown",
    (event) => {
      suppressed = null;
      if (
        event.button !== 0 ||
        event.isPrimary === false ||
        event.defaultPrevented ||
        event.target.closest?.(
          "input, textarea, select, a, [contenteditable=true]",
        )
      )
        return;
      const header = event.target.closest?.(selector);
      const scope = owner(header);
      if (!scope) return;
      stop();
      suppressed = null;
      drag = {
        ...scope,
        header,
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        startX: event.clientX,
        startY: event.clientY,
        index: scope.cells.indexOf(header),
        ids: scope.cells.map((cell) => cell.dataset.columnId),
        started: false,
      };
    },
    { signal },
  );
  doc.addEventListener(
    "pointermove",
    (event) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      drag.x = event.clientX;
      drag.y = event.clientY;
      if (!drag.started) {
        const dx = Math.abs(drag.x - drag.startX),
          dy = Math.abs(drag.y - drag.startY);
        if (dy > 6 && dy > dx) {
          stop();
          return;
        }
        if (dx < 6) return;
        drag.started = true;
        (drag.header.querySelector("button") ?? drag.header).focus({
          preventScroll: true,
        });
        drag.header.setPointerCapture(event.pointerId);
        drag.preview = columnDragPreview(root, drag.header, drag.startX);
        drag.group.dispatchEvent(
          new view.Event("aoife-drag-start", { bubbles: true }),
        );
        drag.cells = [...drag.table.rows]
          .map((row) => row.cells[drag.header.cellIndex])
          .filter(Boolean);
        for (const cell of drag.cells) cell.dataset.columnDragging = "true";
        tick();
      }
      event.preventDefault();
      drag.preview.style.translate = `${drag.x - drag.startX}px ${drag.y - drag.startY}px`;
      target();
    },
    { signal, passive: false },
  );
  doc.addEventListener(
    "pointerup",
    (event) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      if (drag.started) target();
      const destination = drag.target;
      const state = stop();
      if (state.started && destination)
        emit(state.group, state.header.dataset.columnId, state.position);
    },
    { signal },
  );
  const cancel = (event) => {
    if (drag?.pointerId === event.pointerId) stop();
  };
  doc.addEventListener("pointercancel", cancel, { signal });
  root.addEventListener(
    "lostpointercapture",
    (event) => {
      // Touch transfers implicit capture from the pressed sort button to its header.
      if (event.target === drag?.header) cancel(event);
    },
    { signal },
  );
  root.addEventListener(
    "click",
    (event) => {
      if (!suppressed || event.detail === 0) return;
      const header = suppressed;
      suppressed = null;
      if (header.contains(event.target)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    { signal, capture: true },
  );
  doc.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && drag) {
        stop();
        event.preventDefault();
        event.stopPropagation();
      }
    },
    { signal, capture: true },
  );
  root.addEventListener(
    "keydown",
    (event) => {
      if (
        !event.altKey ||
        !event.shiftKey ||
        event.ctrlKey ||
        event.metaKey ||
        !["ArrowLeft", "ArrowRight"].includes(event.key)
      )
        return;
      const header = event.target.closest?.(selector);
      const scope = owner(header);
      if (!scope) return;
      const rtl = view.getComputedStyle(header).direction === "rtl";
      const delta = (event.key === "ArrowRight") !== rtl ? 1 : -1;
      const position = scope.cells.indexOf(header) + delta;
      event.preventDefault();
      event.stopPropagation();
      if (
        position >= 0 &&
        position < scope.cells.length &&
        scope.cells[position].dataset.columnFrozen ===
          header.dataset.columnFrozen
      ) {
        keyboardFocus = {
          node: doc.activeElement,
          table: scope.table,
          id: header.dataset.columnId,
          position,
        };
        emit(scope.group, header.dataset.columnId, position);
      }
    },
    { signal, capture: true },
  );
  const restore = (node, values) => {
    for (const [name, value] of values)
      value === null
        ? node.removeAttribute(name)
        : node.setAttribute(name, value);
    enhanced.delete(node);
  };
  signal.addEventListener(
    "abort",
    () => {
      keyboardFocus = null;
      stop();
      for (const [node, values] of enhanced) restore(node, values);
    },
    { once: true },
  );
  return () => {
    syncFrozen();
    if (
      keyboardFocus &&
      headers(keyboardFocus.table)[keyboardFocus.position]?.dataset.columnId ===
        keyboardFocus.id
    ) {
      const { node } = keyboardFocus;
      keyboardFocus = null;
      // Moving a keyed header can blur its button in WebKit.
      if (
        node?.isConnected &&
        (doc.activeElement === doc.body || doc.activeElement === node)
      )
        node.focus({ preventScroll: true });
    }
    if (drag) {
      const cells = headers(drag.table);
      if (
        !drag.header.isConnected ||
        !owner(drag.header) ||
        cells.length !== drag.ids.length ||
        cells.some((cell, index) => cell.dataset.columnId !== drag.ids[index])
      )
        stop();
    }
    const current = new Set();
    for (const header of root.querySelectorAll(selector)) {
      if (!owner(header)) continue;
      const focus = header.querySelector("button") ?? header;
      current.add(focus);
      if (!enhanced.has(focus)) {
        const names = ["tabindex", "aria-keyshortcuts", "aria-description"];
        enhanced.set(
          focus,
          names.map((name) => [name, focus.getAttribute(name)]),
        );
        if (focus === header) focus.tabIndex = 0;
        focus.setAttribute("aria-keyshortcuts", shortcuts);
        focus.setAttribute(
          "aria-description",
          [focus.getAttribute("aria-description"), description]
            .filter(Boolean)
            .join(" "),
        );
      }
    }
    for (const [node, values] of enhanced)
      if (!current.has(node)) restore(node, values);
  };
}
