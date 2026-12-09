import gleam/string
import gleeunit/should
import lustre/attribute as a
import lustre/element
import lustre/element/html as h
import meridian_ui/file_tree
import meridian_ui/icon
import meridian_ui/selection
import meridian_ui/tree

pub fn custom_icons_receive_nested_entries_and_expansion_without_changing_labels_test() {
  let entries = [
    file_tree.Folder("src", "Sources", False, [
      file_tree.File("src/app.cljs", "app.cljs", True),
    ]),
  ]
  let render = fn(entry: file_tree.Entry, expanded) {
    h.span([a.data("custom-icon", entry.id)], [
      h.text(case entry, expanded {
        file_tree.Folder(..), True -> "Open folder decoration"
        file_tree.Folder(..), False -> "Closed folder decoration"
        file_tree.File(..), _ -> "File decoration"
      }),
    ])
  }
  let open =
    file_tree.view_with_icons(
      "Files",
      selection.Single,
      tree.Model(["src"], ["src/app.cljs"]),
      fn(_) { Nil },
      [],
      entries,
      render,
    )
    |> element.to_string
  open |> string.contains("Open folder decoration") |> should.be_true
  open |> string.contains("data-custom-icon=\"src/app.cljs\"") |> should.be_true
  open
  |> string.contains("aria-hidden=\"true\" class=\"meridian-file-tree-icon\"")
  |> should.be_true
  open |> string.contains(">app.cljs</span>") |> should.be_true
  open |> string.contains("aria-disabled=\"true\"") |> should.be_true
  open |> string.contains("aria-selected=\"true\"") |> should.be_true
  file_tree.view_with_icons(
    "Files",
    selection.Single,
    tree.Model([], []),
    fn(_) { Nil },
    [],
    entries,
    render,
  )
  |> element.to_string
  |> string.contains("Closed folder decoration")
  |> should.be_true
}

pub fn default_icons_reflect_expansion_and_keep_file_fallbacks_test() {
  let folder = file_tree.Folder("empty", "Empty", False, [])
  file_tree.default_icon(folder, True)
  |> element.to_string
  |> should.equal(icon.view(icon.FolderOpen, []) |> element.to_string)
  file_tree.default_icon(folder, False)
  |> element.to_string
  |> should.equal(icon.view(icon.Folder, []) |> element.to_string)
  file_tree.default_icon(file_tree.File("readme", "README", False), False)
  |> element.to_string
  |> should.equal(icon.view(icon.File, []) |> element.to_string)
}
