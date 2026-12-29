export function groupSelectOptions(doc, options, rows) {
  const result = [];
  let label;
  let group;
  for (const [index, row] of rows.entries()) {
    if (options[index].group !== label) {
      label = options[index].group;
      group = undefined;
      if (label) {
        group = doc.createElement("div");
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", label);
        const heading = doc.createElement("div");
        heading.className = "aoife-select-group-label";
        heading.setAttribute("aria-hidden", "true");
        heading.textContent = label;
        group.append(heading);
        result.push(group);
      }
    }
    if (group) group.append(row);
    else result.push(row);
  }
  return result;
}
