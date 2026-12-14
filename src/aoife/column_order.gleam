import gleam/dynamic/decode
import gleam/int
import gleam/list
import lustre/attribute.{type Attribute} as a
import lustre/event

/// Apply to one table's attributes. The caller owns the ordered column list.
/// Headers support pointer dragging and Alt+Shift+Left/Right without extra buttons.
pub fn attributes(on_move: fn(String, Int) -> msg) -> List(Attribute(msg)) {
  [
    a.data("aoife-column-order", "true"),
    event.on(
      "aoife-column-reorder",
      decode.at(["detail"], {
        use id <- decode.field("id", decode.string)
        use position <- decode.field("position", decode.int)
        decode.success(on_move(id, position))
      }),
    )
      |> event.stop_propagation,
  ]
}

/// Keys must be unique. Missing columns are ignored and new columns are appended.
pub fn arrange(
  items: List(item),
  order: List(String),
  key: fn(item) -> String,
) -> List(item) {
  list.append(order, list.map(items, key))
  |> list.unique
  |> list.filter_map(fn(id) { list.find(items, fn(item) { key(item) == id }) })
}

pub fn move(
  items: List(item),
  id: String,
  position: Int,
  key: fn(item) -> String,
) -> List(item) {
  case list.find(items, fn(item) { key(item) == id }) {
    Error(_) -> items
    Ok(item) -> {
      let rest = list.filter(items, fn(item) { key(item) != id })
      let #(before, after) =
        list.split(rest, int.clamp(position, 0, list.length(rest)))
      list.append(before, [item, ..after])
    }
  }
}
