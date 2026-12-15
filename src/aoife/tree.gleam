import aoife/hierarchy.{type Node}
import aoife/selection.{type Mode, Multiple}
import gleam/dynamic/decode
import gleam/int
import gleam/list
import gleam/string
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h
import lustre/event

pub type Model {
  Model(expanded: List(String), selected: List(String))
}

pub type Action {
  Expand(String)
  Select(String)
  Activate(String)
}

pub type Activation {
  SingleClick
  DoubleClick
}

/// Configure branch-label activation without changing keyboard disclosure.
pub fn interaction(
  show_toggles: Bool,
  expand_on: Activation,
) -> List(Attribute(msg)) {
  [
    a.data("tree-toggles", case show_toggles {
      True -> "true"
      False -> "false"
    }),
    a.data("tree-expand-on", case expand_on {
      SingleClick -> "single"
      DoubleClick -> "double"
    }),
  ]
}

/// Shared presentation attributes for Tree, TreeSelect, FileTree and TreeTable.
pub fn appearance(
  lines: Bool,
  boxed_toggles: Bool,
  animated: Bool,
) -> List(Attribute(msg)) {
  [
    a.data("tree-lines", case lines {
      True -> "true"
      False -> "false"
    }),
    a.data("tree-boxes", case boxed_toggles {
      True -> "true"
      False -> "false"
    }),
    a.data("tree-animate", case animated {
      True -> "true"
      False -> "false"
    }),
  ]
}

/// Custom decorative glyphs for collapsed and expanded branches, including tree tables.
pub fn glyphs(collapsed: String, expanded: String) -> List(Attribute(msg)) {
  [
    a.style("--tree-expand-symbol", css_string(collapsed)),
    a.style("--tree-collapse-symbol", css_string(expanded)),
  ]
}

fn css_string(value: String) -> String {
  let value =
    value
    |> string.replace("\\", "\\\\")
    |> string.replace("\"", "\\\"")
    |> string.replace("\n", "\\a ")
    |> string.replace("\r", "\\d ")
    |> string.replace("\u{000c}", "\\c ")
    |> string.replace("\u{0000}", "\u{fffd}")
  "\"" <> value <> "\""
}

pub fn update(model: Model, action: Action, mode: Mode) -> Model {
  case action {
    Expand(id) ->
      Model(..model, expanded: selection.toggle(model.expanded, id, Multiple))
    Select(id) ->
      Model(..model, selected: selection.toggle(model.selected, id, mode))
    Activate(id) ->
      model |> update(Select(id), mode) |> update(Expand(id), mode)
  }
}

pub fn view(
  label: String,
  mode: Mode,
  model: Model,
  on_action: fn(Action) -> msg,
  attrs: List(Attribute(msg)),
  nodes: List(Node),
) -> Element(msg) {
  view_with(label, mode, model, on_action, attrs, nodes, fn(node) {
    h.text(node.label)
  })
}

/// Render non-interactive node content, including its visible label.
pub fn view_with(
  label: String,
  mode: Mode,
  model: Model,
  on_action: fn(Action) -> msg,
  attrs: List(Attribute(msg)),
  nodes: List(Node),
  render: fn(Node) -> Element(msg),
) -> Element(msg) {
  case hierarchy.validate(nodes) {
    Error(_) -> h.p([a.role("alert")], [h.text("Invalid tree options.")])
    Ok(_) ->
      h.ul(
        [
          a.class("aoife-tree"),
          a.role("tree"),
          a.aria_label(label),
          a.aria_multiselectable(mode == Multiple),
          a.data("aoife-tree", "true"),
          ..attrs
        ],
        branches(nodes, 1, "", model, on_action, render),
      )
  }
}

fn branches(
  nodes: List(Node),
  level: Int,
  parent: String,
  model: Model,
  on_action: fn(Action) -> msg,
  render: fn(Node) -> Element(msg),
) -> List(Element(msg)) {
  let count = list.length(nodes)
  list.index_map(nodes, fn(node, index) {
    let expanded = list.contains(model.expanded, node.id)
    h.li(
      [
        a.role("treeitem"),
        a.tabindex(-1),
        a.aria_selected(list.contains(model.selected, node.id)),
        a.aria_disabled(node.disabled),
        a.attribute("aria-level", int.to_string(level)),
        a.attribute("aria-posinset", int.to_string(index + 1)),
        a.attribute("aria-setsize", int.to_string(count)),
        case node.children {
          [] -> a.none()
          _ -> a.aria_expanded(expanded)
        },
        a.data("tree-id", node.id),
        a.data("tree-parent", parent),
      ],
      [
        h.div([a.class("aoife-tree-row")], [
          case node.children {
            [] -> h.span([a.class("aoife-tree-spacer")], [])
            _ ->
              h.span(
                [
                  a.class("aoife-tree-toggle"),
                  a.aria_hidden(True),
                  a.data("tree-expand", "true"),
                  case node.disabled {
                    True -> a.none()
                    False ->
                      event.on_click(on_action(Expand(node.id)))
                      |> event.stop_propagation
                  },
                ],
                [
                  h.text(case expanded {
                    True -> "\u{2212}"
                    False -> "+"
                  }),
                ],
              )
          },
          h.span(
            [
              a.data("tree-select", "true"),
              case node.disabled {
                True -> a.none()
                False ->
                  event.on(
                    "aoife-tree-activate",
                    decode.success(on_action(Activate(node.id))),
                  )
                  |> event.stop_propagation
              },
              case node.disabled {
                True -> a.none()
                False ->
                  event.on_click(on_action(Select(node.id)))
                  |> event.stop_propagation
              },
            ],
            [render(node)],
          ),
        ]),
        case node.children {
          [] -> element.none()
          children ->
            h.ul([a.role("group"), a.hidden(!expanded)], case expanded {
              True ->
                branches(children, level + 1, node.id, model, on_action, render)
              False -> []
            })
        },
      ],
    )
  })
}
