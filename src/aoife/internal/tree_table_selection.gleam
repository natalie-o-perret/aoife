import aoife/hierarchy.{type Node}
import gleam/list
import gleam/set.{type Set}

/// Selection stores enabled leaf IDs. Disabled branches exclude their descendants.
pub fn ids(nodes: List(Node)) -> List(String) {
  list.flat_map(nodes, fn(node) {
    case node.disabled, node.children {
      True, _ -> []
      False, [] -> [node.id]
      False, children -> ids(children)
    }
  })
}

pub fn branch(nodes: List(Node), id: String) -> List(String) {
  let allowed = ids(nodes) |> set.from_list
  case hierarchy.all(nodes) |> list.find(fn(node) { node.id == id }) {
    Error(_) -> []
    Ok(node) -> ids([node]) |> list.filter(set.contains(allowed, _))
  }
}

pub fn state(selected: Set(String), ids: List(String)) -> #(Bool, Bool) {
  let any = list.any(ids, set.contains(selected, _))
  let all = ids != [] && list.all(ids, set.contains(selected, _))
  #(all, any && !all)
}

pub fn toggle(selected: List(String), ids: List(String)) -> List(String) {
  let chosen = set.from_list(selected)
  case list.all(ids, set.contains(chosen, _)) {
    True -> {
      let removed = set.from_list(ids)
      list.filter(selected, fn(id) { !set.contains(removed, id) })
    }
    False ->
      list.append(
        selected,
        list.filter(ids, fn(id) { !set.contains(chosen, id) }),
      )
  }
}
