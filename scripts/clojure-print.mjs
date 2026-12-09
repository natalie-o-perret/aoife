// Small Clojure form printer: forms are atoms (strings) or { open, close, items }.
export const list = (...items) => ({ open: "(", close: ")", items });
export const vector = (...items) => ({ open: "[", close: "]", items });
export const jsArray = (...items) => ({ open: "#js [", close: "]", items });
export const jsObject = (...items) => ({ open: "#js {", close: "}", items });

const width = 80;
const bodyForms = new Set([
  "def",
  "defn",
  "defn-",
  "fn",
  "let",
  "if",
  "when",
  "ns",
]);
const flat = (form) =>
  typeof form === "string"
    ? form
    : `${form.open}${form.items.map(flat).join(" ")}${form.close}`;

/** Fits short forms on one line, otherwise breaks them in common Clojure style. */
export function print(form, column = 0) {
  const line = flat(form);
  if (typeof form === "string" || column + line.length <= width) return line;
  const { open, close, items } = form;
  const [head, ...rest] = items;
  // Require specs and parameter vectors read best on one line.
  const atoms = (value) =>
    value.items.every((item) => typeof item === "string");
  if (
    atoms(form) ||
    (open === "[" &&
      items.every((item) => typeof item === "string" || atoms(item)))
  )
    return line;
  if (head === "cond") {
    const pad = " ".repeat(column + 2);
    const pairs = [];
    for (let index = 0; index < rest.length; index += 2) {
      const pair = `${print(rest[index], column + 2)} ${print(rest[index + 1], column + 2)}`;
      pairs.push(
        pair.includes("\n") || column + 2 + pair.length > width
          ? `${print(rest[index], column + 2)}\n${pad}  ${print(rest[index + 1], column + 4)}`
          : pair,
      );
    }
    return `(cond\n${pad}${pairs.join(`\n${pad}`)})`;
  }
  if (open !== "(" || typeof head !== "string") {
    const pad = " ".repeat(column + open.length);
    return `${open}${items.map((item, index) => (index ? pad : "") + print(item, column + open.length)).join("\n")}${close}`;
  }
  if (head === "let" || bodyForms.has(head)) {
    // Keep names, parameters and bindings beside the head, then indent the body.
    const inline = head.startsWith("def") ? 2 : 1;
    let text = `(${head}`;
    for (const item of rest.slice(0, inline))
      text += ` ${head === "let" ? bindings(item, column + head.length + 2) : print(item, column + text.length + 1)}`;
    for (const item of rest.slice(inline))
      text += `\n${" ".repeat(column + 2)}${print(item, column + 2)}`;
    return `${text})`;
  }
  const start = column + head.length + 2;
  if (!rest.length || start + flat(rest[0]).length > width + 20)
    return `(${head}${rest.map((item) => `\n${" ".repeat(column + 2)}${print(item, column + 2)}`).join("")})`;
  return `(${head} ${rest.map((item, index) => (index ? " ".repeat(start) : "") + print(item, start)).join("\n")})`;
}

function bindings(form, column) {
  const pairs = [];
  for (let index = 0; index < form.items.length; index += 2) {
    const name = form.items[index];
    pairs.push(
      `${name} ${print(form.items[index + 1], column + name.length + 2)}`,
    );
  }
  return `[${pairs.join(`\n${" ".repeat(column + 1)}`)}]`;
}
