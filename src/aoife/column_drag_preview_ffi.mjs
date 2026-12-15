export function columnDragPreview(root, header, x) {
  const doc = root.ownerDocument;
  const box = header.getBoundingClientRect();
  const width = Math.min(box.width, doc.defaultView.innerWidth - 24);
  const preview = doc.createElement("div");
  preview.className = "aoife-table-scroll aoife-column-drag-preview";
  preview.inert = true;
  preview.setAttribute("aria-hidden", "true");
  preview.setAttribute("popover", "manual");
  preview.style.left = `${x - Math.min(x - box.left, width - 12)}px`;
  preview.style.top = `${box.top}px`;
  preview.style.inlineSize = `${width}px`;
  preview.style.blockSize = `${box.height}px`;
  const table = header.closest("table").cloneNode(false);
  const row = table.createTHead().insertRow();
  row.append(header.cloneNode(true));
  // Match list previews: decorative clones never duplicate form or widget identity.
  for (const node of [table, ...table.querySelectorAll("*")]) {
    for (const { name } of [...node.attributes])
      if (
        [
          "id",
          "name",
          "tabindex",
          "autofocus",
          "aria-labelledby",
          "aria-describedby",
          "aria-keyshortcuts",
        ].includes(name) ||
        /^data-(?:aoife-|column-|tooltip)/.test(name)
      )
        node.removeAttribute(name);
  }
  preview.append(table);
  root.append(preview);
  preview.showPopover?.();
  return preview;
}
