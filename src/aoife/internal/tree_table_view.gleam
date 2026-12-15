import aoife/button
import aoife/hierarchy.{type Entry, type Node}
import aoife/internal/table_empty
import gleam/dict.{type Dict}
import gleam/int
import gleam/list
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h
import lustre/element/keyed
import lustre/event

pub fn table(
  label: String,
  attrs: List(Attribute(msg)),
  headings: List(#(String, Element(msg))),
  rows: List(#(String, Element(msg))),
) -> Element(msg) {
  h.div(
    [
      a.class("aoife-table-scroll"),
      a.tabindex(0),
      a.role("region"),
      a.aria_label(label),
      ..attrs
    ],
    [
      h.table([a.class("aoife-tree-table")], [
        h.caption([], [h.text(label)]),
        h.thead([], [keyed.element("tr", [], headings)]),
        keyed.element("tbody", [], rows),
      ]),
      case rows {
        [] -> table_empty.view()
        _ -> element.none()
      },
    ],
  )
}

pub fn row_attributes(entry: Entry) -> List(Attribute(msg)) {
  let depth = int.to_string(entry.level - 1)
  [
    a.data("tree-row", entry.node.id),
    a.data("tree-depth", depth),
    a.style("--tree-depth", depth),
    a.data("tree-last", case entry.position == entry.siblings {
      True -> "true"
      False -> "false"
    }),
  ]
}

pub fn guides(entries: List(Entry)) -> Dict(String, List(Int)) {
  let #(_, guides) =
    list.fold(entries, #([], dict.new()), fn(acc, entry) {
      let #(ancestors, guides) = acc
      let ancestors =
        list.drop_while(ancestors, fn(parent: Entry) {
          parent.level >= entry.level
        })
      let levels =
        ancestors
        |> list.filter(fn(parent) { parent.position < parent.siblings })
        |> list.map(fn(parent) { parent.level - 1 })
      #([entry, ..ancestors], dict.insert(guides, entry.node.id, levels))
    })
  guides
}

pub fn name_cell(
  entry: Entry,
  guides: List(Int),
  expanded: List(String),
  on_toggle: fn(String) -> msg,
  render: fn(Node) -> Element(msg),
) -> Element(msg) {
  let open = list.contains(expanded, entry.node.id)
  h.th(
    [
      a.scope("row"),
      a.style(
        "padding-inline-start",
        "calc(12px + " <> int.to_string(entry.level - 1) <> "rem)",
      ),
    ],
    list.append(
      list.map(guides, fn(level) {
        h.span(
          [
            a.class("aoife-tree-table-guide"),
            a.data("tree-guide", int.to_string(level)),
            a.style("--tree-guide-depth", int.to_string(level)),
            a.aria_hidden(True),
          ],
          [],
        )
      }),
      [
        case entry.node.children {
          [] ->
            h.span([a.class("aoife-tree-table-label")], [
              h.span([a.class("aoife-tree-spacer"), a.aria_hidden(True)], []),
              render(entry.node),
            ])
          _ ->
            button.text(
              [
                a.class("aoife-tree-table-toggle"),
                a.data("tree-table-toggle", entry.node.id),
                a.disabled(entry.node.disabled),
                a.aria_expanded(open),
                event.on_click(on_toggle(entry.node.id)),
              ],
              [
                h.span([a.class("aoife-tree-toggle"), a.aria_hidden(True)], [
                  h.text(case open {
                    True -> "-"
                    False -> "+"
                  }),
                ]),
                render(entry.node),
              ],
            )
        },
      ],
    ),
  )
}
