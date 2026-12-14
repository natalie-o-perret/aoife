import aoife/checkbox
import gleam/json
import gleam/list
import lustre/attribute as a
import lustre/element.{type Element}
import lustre/event

pub fn toggle(selected: List(String), ids: List(String)) -> List(String) {
  case list.all(ids, fn(id) { list.contains(selected, id) }) {
    True -> list.filter(selected, fn(id) { !list.contains(ids, id) })
    False -> list.unique(list.append(selected, ids))
  }
}

pub fn header(
  label: String,
  selected: List(String),
  ids: List(String),
  on_select: fn(List(String)) -> msg,
) -> Element(msg) {
  let count = list.count(ids, fn(id) { list.contains(selected, id) })
  let checked = ids != [] && count == list.length(ids)
  let mixed = count > 0 && !checked
  checkbox.view("Select all " <> label <> " on this page", "Select this page", [
    a.checked(checked),
    a.disabled(ids == []),
    a.property("indeterminate", json.bool(mixed)),
    a.aria_checked(case mixed, checked {
      True, _ -> "mixed"
      _, True -> "true"
      _, False -> "false"
    }),
    event.on_check(fn(_) { on_select(ids) }),
  ])
}
