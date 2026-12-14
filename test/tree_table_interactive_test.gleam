import aoife/hierarchy.{type Node, Node}
import aoife/internal/tree_table_selection as selection
import aoife/table
import aoife/tree_table_interactive as grid
import gleam/list
import gleam/option.{None, Some}
import gleam/set
import gleam/string
import gleeunit/should
import lustre/element/html as h

fn nodes() {
  [
    Node("parent", "Z folder", False, [
      Node("b", "B.fs", False, []),
      Node("a", "A.kt", False, []),
      Node("locked", "Locked", True, [Node("secret", "Secret", False, [])]),
    ]),
    Node("root", "A.js", False, []),
  ]
}

fn update(model, action) {
  grid.update(model, action, nodes(), ["name", "kind", "id"])
}

pub fn selection_includes_hidden_leaves_and_preserves_disabled_subtrees_test() {
  let initial = grid.Model([], [], None, [])
  let one = update(initial, grid.Select("a"))
  selection.state(set.from_list(one.selected), ["a", "b"])
  |> should.equal(#(False, True))
  let branch = update(one, grid.Select("parent"))
  branch.selected |> list.sort(string.compare) |> should.equal(["a", "b"])
  update(branch, grid.Select("parent")).selected |> should.equal([])
  update(initial, grid.Select("secret")).selected |> should.equal([])
  update(initial, grid.Select("missing")).selected |> should.equal([])
  let all = update(initial, grid.SelectAll)
  all.selected |> list.sort(string.compare) |> should.equal(["a", "b", "root"])
  update(all, grid.SelectAll).selected |> should.equal([])
}

pub fn sibling_sorting_preserves_parents_and_cycles_back_to_original_order_test() {
  let columns = [
    table.Column(
      "name",
      "Name",
      Some(fn(a: Node, b: Node) { string.compare(a.label, b.label) }),
      fn(_) { h.text("") },
    ),
  ]
  let initial = grid.Model(["parent"], ["a"], None, [])
  let ascending = update(initial, grid.SortBy("name"))
  let sorted = grid.sorted_nodes(nodes(), ascending.sort, columns)
  list.map(sorted, fn(node) { node.id }) |> should.equal(["root", "parent"])
  let assert [_, folder] = sorted
  list.map(folder.children, fn(node) { node.id })
  |> should.equal(["a", "b", "locked"])
  ascending.selected |> should.equal(["a"])
  ascending.expanded |> should.equal(["parent"])
  let descending = update(ascending, grid.SortBy("name"))
  descending.sort |> should.equal(Some(table.Sort("name", table.Descending)))
  update(descending, grid.SortBy("name")).sort |> should.equal(None)
}

pub fn column_order_handles_new_hidden_duplicate_and_unknown_columns_test() {
  grid.column_order(["name", "kind", "id"], ["id", "missing", "id"])
  |> should.equal(["id", "name", "kind"])
  let initial = grid.Model([], [], None, [])
  let moved = update(initial, grid.MoveColumn("name", 99))
  moved.columns |> should.equal(["kind", "id", "name"])
  update(moved, grid.MoveColumn("name", -5)).columns
  |> should.equal(["name", "kind", "id"])
  update(initial, grid.MoveColumn("unknown", 0)) |> should.equal(initial)
}
