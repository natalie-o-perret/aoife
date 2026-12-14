import aoife/hierarchy.{Node}
import aoife/tree_table
import gleam/list
import gleam/string
import gleeunit/should
import lustre/attribute as a
import lustre/element
import lustre/element/html as h

pub fn custom_labels_render_at_five_levels_without_changing_plain_view_test() {
  let nodes = [
    Node("root", "Workspace", False, [
      Node("source", "Source", False, [
        Node("components", "Components", False, [
          Node("button", "Button", True, [
            Node("file", "Button.gleam", False, []),
          ]),
        ]),
      ]),
    ]),
  ]
  let expanded = ["root", "source", "components", "button"]
  let columns = [tree_table.Column("ID", fn(node) { h.text(node.id) })]
  let html =
    tree_table.view_with(
      "Files",
      expanded,
      fn(_) { Nil },
      [],
      columns,
      nodes,
      fn(node) {
        h.span([a.data("custom-label", node.id)], [h.text(node.label)])
      },
    )
    |> element.to_string
  html |> string.split("data-custom-label=") |> list.length |> should.equal(6)
  html |> string.contains("data-tree-depth=\"4\"") |> should.be_true
  html |> string.contains("data-tree-table-toggle=\"button\"") |> should.be_true
  html |> string.contains("disabled") |> should.be_true
  html |> string.contains("Button.gleam") |> should.be_true
  let plain =
    tree_table.view("Files", expanded, fn(_) { Nil }, [], columns, nodes)
    |> element.to_string
  plain |> string.contains("data-custom-label=") |> should.be_false
  plain |> string.contains("Button.gleam") |> should.be_true
  tree_table.view("Files", [], fn(_) { Nil }, [], columns, nodes)
  |> element.to_string
  |> string.contains("Button.gleam")
  |> should.be_false
}
