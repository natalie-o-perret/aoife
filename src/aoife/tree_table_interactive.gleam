import aoife/button
import aoife/checkbox
import aoife/column_order as columns
import aoife/hierarchy.{type Node}
import aoife/icon
import aoife/internal/tree_table_selection as selection
import aoife/internal/tree_table_view as rendering
import aoife/table
import aoife/tooltip
import gleam/dict
import gleam/json
import gleam/list
import gleam/option.{type Option, None, Some}
import gleam/result
import gleam/set.{type Set}
import gleam/string
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h
import lustre/element/keyed
import lustre/event

pub type Model {
  Model(
    expanded: List(String),
    selected: List(String),
    sort: Option(table.Sort),
    columns: List(String),
  )
}

pub type Action {
  Expand(String)
  Select(String)
  SelectAll
  SortBy(String)
  MoveColumn(id: String, position: Int)
}

/// Nodes and column IDs come from the caller. Selection includes collapsed descendants.
pub fn update(
  model: Model,
  action: Action,
  nodes: List(Node),
  columns: List(String),
) -> Model {
  case action {
    Expand(id) ->
      Model(..model, expanded: case list.contains(model.expanded, id) {
        True -> list.filter(model.expanded, fn(value) { value != id })
        False -> [id, ..model.expanded]
      })
    Select(id) ->
      Model(
        ..model,
        selected: selection.toggle(model.selected, selection.branch(nodes, id)),
      )
    SelectAll ->
      Model(
        ..model,
        selected: selection.toggle(model.selected, selection.ids(nodes)),
      )
    SortBy(id) ->
      Model(..model, sort: case model.sort {
        Some(table.Sort(previous, table.Ascending)) if previous == id ->
          Some(table.Sort(id, table.Descending))
        Some(table.Sort(previous, table.Descending)) if previous == id -> None
        _ -> Some(table.Sort(id, table.Ascending))
      })
    MoveColumn(id, position) -> {
      let order = column_order(columns, model.columns)
      case list.contains(order, id) {
        False -> model
        True ->
          Model(
            ..model,
            columns: columns.move(order, id, position, fn(id) { id }),
          )
      }
    }
  }
}

pub fn column_order(
  available: List(String),
  requested: List(String),
) -> List(String) {
  columns.arrange(available, requested, fn(id) { id })
}

/// Stable sibling sorting never moves children out of their parent group.
pub fn sorted_nodes(
  nodes: List(Node),
  sort: Option(table.Sort),
  columns: List(table.Column(Node, msg)),
) -> List(Node) {
  case sort {
    None -> nodes
    Some(_) ->
      list.map(table.sort_rows(nodes, sort, columns), fn(node) {
        hierarchy.Node(
          ..node,
          children: sorted_nodes(node.children, sort, columns),
        )
      })
  }
}

/// The built-in Name column uses the reserved ID "name". Other IDs must be unique.
/// Headers support pointer dragging and Alt+Shift+Left/Right. Checkboxes select enabled leaves.
pub fn view(
  label: String,
  model: Model,
  on_action: fn(Action) -> msg,
  attrs: List(Attribute(msg)),
  columns: List(table.Column(Node, msg)),
  nodes: List(Node),
  render: fn(Node) -> Element(msg),
  checkboxes: Bool,
) -> Element(msg) {
  let columns = [
    table.Column(
      "name",
      "Name",
      Some(fn(left: Node, right: Node) {
        string.compare(left.label, right.label)
      }),
      render,
    ),
    ..columns
  ]
  let ids = list.map(columns, fn(column) { column.id })
  case
    hierarchy.validate(nodes),
    list.length(list.unique(ids)) == list.length(ids)
    && !list.contains(ids, "")
    && !list.contains(ids, "__selection")
  {
    Ok(_), True ->
      render_table(
        label,
        model,
        on_action,
        attrs,
        columns,
        nodes,
        render,
        checkboxes,
      )
    _, _ -> h.p([a.role("alert")], [h.text("Invalid tree rows or column IDs.")])
  }
}

fn render_table(
  label: String,
  model: Model,
  on_action: fn(Action) -> msg,
  attrs: List(Attribute(msg)),
  columns: List(table.Column(Node, msg)),
  nodes: List(Node),
  render: fn(Node) -> Element(msg),
  checkboxes: Bool,
) -> Element(msg) {
  let order =
    column_order(list.map(columns, fn(column) { column.id }), model.columns)
  let columns =
    list.filter_map(order, fn(id) {
      list.find(columns, fn(column) { column.id == id })
    })
  let allowed = selection.ids(nodes) |> set.from_list
  let selected = set.from_list(model.selected)
  let entries =
    hierarchy.entries(sorted_nodes(nodes, model.sort, columns), model.expanded)
  let guides = rendering.guides(entries)
  rendering.table(
    label,
    list.append(
      columns.attributes(fn(id, position) {
        on_action(MoveColumn(id, position))
      }),
      attrs,
    ),
    list.append(
      case checkboxes {
        True -> [
          #(
            "__selection",
            h.th([a.scope("col"), a.class("aoife-tree-table-selection")], [
              check(
                "Select all files",
                set.to_list(allowed),
                selected,
                on_action(SelectAll),
              ),
            ]),
          ),
        ]
        False -> []
      },
      list.map(columns, fn(column) {
        #(column.id, heading(column, model.sort, on_action))
      }),
    ),
    list.map(entries, fn(entry) {
      let leaf_ids =
        selection.ids([entry.node]) |> list.filter(set.contains(allowed, _))
      let #(checked, _) = selection.state(selected, leaf_ids)
      #(
        entry.node.id,
        keyed.element(
          "tr",
          [
            a.data("selected", case checked {
              True -> "true"
              False -> "false"
            }),
            ..rendering.row_attributes(entry)
          ],
          list.append(
            case checkboxes {
              True -> [
                #(
                  "__selection",
                  h.td([a.class("aoife-tree-table-selection")], [
                    check(
                      "Select " <> entry.node.label,
                      leaf_ids,
                      selected,
                      on_action(Select(entry.node.id)),
                    ),
                  ]),
                ),
              ]
              False -> []
            },
            list.map(columns, fn(column) {
              #(column.id, case column.id {
                "name" ->
                  rendering.name_cell(
                    entry,
                    dict.get(guides, entry.node.id) |> result.unwrap([]),
                    model.expanded,
                    fn(id) { on_action(Expand(id)) },
                    render,
                  )
                _ -> h.td([], [column.cell(entry.node)])
              })
            }),
          ),
        ),
      )
    }),
  )
}

fn check(
  label: String,
  ids: List(String),
  selected: Set(String),
  action: msg,
) -> Element(msg) {
  let #(checked, mixed) = selection.state(selected, ids)
  checkbox.view(label, "", [
    a.checked(checked),
    a.disabled(ids == []),
    a.property("indeterminate", json.bool(mixed)),
    a.aria_checked(case mixed, checked {
      True, _ -> "mixed"
      False, True -> "true"
      False, False -> "false"
    }),
    event.on_check(fn(_) { action }),
  ])
}

fn heading(
  column: table.Column(Node, msg),
  sort: Option(table.Sort),
  on_action: fn(Action) -> msg,
) -> Element(msg) {
  let direction = case sort {
    Some(table.Sort(id, direction)) if id == column.id -> Some(direction)
    _ -> None
  }
  h.th(
    [
      a.scope("col"),
      a.data("tree-column", column.id),
      a.data("column-id", column.id),
      ..case direction {
        Some(table.Ascending) -> [a.attribute("aria-sort", "ascending")]
        Some(table.Descending) -> [a.attribute("aria-sort", "descending")]
        None -> []
      }
    ],
    [
      h.div([a.class("aoife-tree-table-heading")], [
        case column {
          table.Column(_, _, Some(_), _) ->
            button.text(
              [
                a.class("aoife-table-sort"),
                tooltip.hint(case direction {
                  Some(table.Descending) ->
                    "Restore original order for " <> column.label
                  Some(table.Ascending) ->
                    "Sort " <> column.label <> " descending"
                  None -> "Sort " <> column.label <> " ascending"
                }),
                event.on_click(on_action(SortBy(column.id))),
              ],
              [
                h.text(column.label),
                icon.view(
                  case direction {
                    Some(table.Ascending) -> icon.SortAscending
                    Some(table.Descending) -> icon.SortDescending
                    None -> icon.Sort
                  },
                  [a.class("aoife-sort-direction")],
                ),
              ],
            )
          _ -> h.text(column.label)
        },
      ]),
    ],
  )
}
