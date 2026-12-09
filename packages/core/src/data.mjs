import { toList } from "@meridian-ui/core/runtime/prelude.mjs";
import * as nodes from "@meridian-ui/core/runtime/lustre/lustre/element.mjs";
import * as attributes from "@meridian-ui/core/runtime/lustre/lustre/attribute.mjs";
import * as events from "@meridian-ui/core/runtime/lustre/lustre/event.mjs";
import * as decode from "@meridian-ui/core/runtime/gleam_stdlib/gleam/dynamic/decode.mjs";

export { Ok, Error } from "@meridian-ui/core/runtime/prelude.mjs";
export {
  Some,
  None,
  Option$None$const as none,
} from "@meridian-ui/core/runtime/gleam_stdlib/gleam/option.mjs";
export {
  Lt,
  Eq,
  Gt,
} from "@meridian-ui/core/runtime/gleam_stdlib/gleam/order.mjs";
export const text = nodes.text;
export const list = (values) => toList(Array.from(values));
export const node = (tag, attrs = {}, children = []) =>
  nodes.element(tag, properties(attrs), list(children));

export function properties(values) {
  return toList(
    Object.entries(values)
      .filter(([, value]) => value != null)
      .map(([name, value]) => {
        if (/^on[A-Z]/.test(name))
          return events.on(
            name.slice(2).toLowerCase(),
            decode.map(decode.dynamic, value),
          );
        if (
          name === "value" ||
          name === "checked" ||
          (typeof value === "boolean" && !/^(aria|data)-/.test(name))
        )
          return attributes.property(name, value);
        if (name === "className") name = "class";
        return attributes.attribute(name, String(value));
      }),
  );
}
