import gleam/json
import gleam/list
import lustre/attribute.{type Attribute} as a

/// Freeze chosen column IDs at the logical start/end, following RTL direction.
/// Use `arrange` with the same IDs to keep frozen groups at the table edges.
pub fn attributes(
  start: List(String),
  end: List(String),
) -> List(Attribute(msg)) {
  [
    a.data(
      "aoife-frozen-columns",
      json.object([
        #("start", json.array(start, json.string)),
        #("end", json.array(end, json.string)),
      ])
        |> json.to_string,
    ),
  ]
}

/// Preserve caller order within each group. Start wins if an ID occurs in both.
pub fn arrange(
  columns: List(column),
  start: List(String),
  end: List(String),
  key: fn(column) -> String,
) -> List(column) {
  let first =
    list.filter(columns, fn(column) { list.contains(start, key(column)) })
  let middle =
    list.filter(columns, fn(column) {
      !list.contains(start, key(column)) && !list.contains(end, key(column))
    })
  let last =
    list.filter(columns, fn(column) {
      !list.contains(start, key(column)) && list.contains(end, key(column))
    })
  list.append(first, list.append(middle, last))
}
