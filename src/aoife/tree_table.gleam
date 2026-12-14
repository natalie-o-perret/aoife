import aoife/hierarchy.{type Node}
import aoife/internal/tree_table_view
import gleam/dict
import gleam/int
import gleam/list
import gleam/result
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h

pub type Column(msg) {
  Column(label: String, cell: fn(Node) -> Element(msg))
}

/// Native table navigation and disclosure buttons avoid a partial treegrid keyboard model.
pub fn view(
  label: String,
  expanded: List(String),
  on_toggle: fn(String) -> msg,
  attrs: List(Attribute(msg)),
  columns: List(Column(msg)),
  nodes: List(Node),
) -> Element(msg) {
  view_with(label, expanded, on_toggle, attrs, columns, nodes, fn(node) {
    h.text(node.label)
  })
}

/// Render non-interactive node content, including its visible label.
pub fn view_with(
  label: String,
  expanded: List(String),
  on_toggle: fn(String) -> msg,
  attrs: List(Attribute(msg)),
  columns: List(Column(msg)),
  nodes: List(Node),
  render: fn(Node) -> Element(msg),
) -> Element(msg) {
  let entries = hierarchy.entries(nodes, expanded)
  let guides = tree_table_view.guides(entries)
  tree_table_view.table(
    label,
    attrs,
    [
      #("name", h.th([a.scope("col")], [h.text("Name")])),
      ..list.index_map(columns, fn(column, index) {
        #(int.to_string(index), h.th([a.scope("col")], [h.text(column.label)]))
      })
    ],
    list.map(entries, fn(entry) {
      #(
        entry.node.id,
        h.tr(tree_table_view.row_attributes(entry), [
          tree_table_view.name_cell(
            entry,
            dict.get(guides, entry.node.id) |> result.unwrap([]),
            expanded,
            on_toggle,
            render,
          ),
          ..list.map(columns, fn(column) { h.td([], [column.cell(entry.node)]) })
        ]),
      )
    }),
  )
}
