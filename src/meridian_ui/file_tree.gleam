import gleam/dict
import gleam/list
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h
import meridian_ui/hierarchy
import meridian_ui/icon
import meridian_ui/selection.{type Mode}
import meridian_ui/tree

pub type Entry {
  File(id: String, name: String, disabled: Bool)
  Folder(id: String, name: String, disabled: Bool, children: List(Entry))
}

/// Caller-owned files, expansion and selection. No filesystem access or file mutations.
/// Use tree.update for actions. IDs must be unique, including empty folders.
pub fn view(
  label: String,
  mode: Mode,
  model: tree.Model,
  on_action: fn(tree.Action) -> msg,
  attrs: List(Attribute(msg)),
  entries: List(Entry),
) -> Element(msg) {
  view_with_icons(label, mode, model, on_action, attrs, entries, default_icon)
}

/// Decorative icons receive the original entry and its current expansion state.
pub fn view_with_icons(
  label: String,
  mode: Mode,
  model: tree.Model,
  on_action: fn(tree.Action) -> msg,
  attrs: List(Attribute(msg)),
  entries: List(Entry),
  render_icon: fn(Entry, Bool) -> Element(msg),
) -> Element(msg) {
  let indexed =
    flatten(entries)
    |> list.map(fn(entry) { #(entry.id, entry) })
    |> dict.from_list
  tree.view_with(
    label,
    mode,
    model,
    on_action,
    [a.class("meridian-file-tree"), ..attrs],
    list.map(entries, node),
    fn(node) {
      let assert Ok(entry) = dict.get(indexed, node.id)
      h.span([a.class("meridian-file-tree-label")], [
        h.span([a.class("meridian-file-tree-icon"), a.aria_hidden(True)], [
          render_icon(entry, list.contains(model.expanded, entry.id)),
        ]),
        h.text(node.label),
      ])
    },
  )
}

pub fn default_icon(entry: Entry, expanded: Bool) -> Element(msg) {
  icon.view(
    case entry, expanded {
      File(..), _ -> icon.File
      Folder(..), True -> icon.FolderOpen
      Folder(..), False -> icon.Folder
    },
    [],
  )
}

fn node(entry: Entry) -> hierarchy.Node {
  case entry {
    File(id, name, disabled) -> hierarchy.Node(id, name, disabled, [])
    Folder(id, name, disabled, children) ->
      hierarchy.Node(id, name, disabled, list.map(children, node))
  }
}

fn flatten(entries: List(Entry)) -> List(Entry) {
  list.flat_map(entries, fn(entry) {
    case entry {
      File(..) -> [entry]
      Folder(_, _, _, children) -> [entry, ..flatten(children)]
    }
  })
}
