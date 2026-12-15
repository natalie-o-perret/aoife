import aoife/file_tree
import aoife/selection
import aoife/tree
import gleam/int
import gleam/list
import gleam/string
import gleeunit/should
import lustre/element

pub fn closed_file_folders_do_not_render_hidden_subtrees_test() {
  let entries = [
    file_tree.Folder(
      "src",
      "Sources",
      False,
      list.index_map(list.repeat(Nil, 200), fn(_, offset) {
        let index = offset + 1
        file_tree.File(
          int.to_string(index),
          "File " <> int.to_string(index),
          False,
        )
      }),
    ),
  ]
  let render = fn(expanded) {
    file_tree.view(
      "Files",
      selection.Single,
      tree.Model(expanded, ["200"]),
      fn(_) { Nil },
      [],
      entries,
    )
    |> element.to_string
  }
  let closed = render([])
  closed |> string.contains("File 200") |> should.be_false
  closed |> string.split("role=\"treeitem\"") |> list.length |> should.equal(2)
  let open = render(["src"])
  open |> string.contains("File 200") |> should.be_true
  open |> string.contains("aria-selected=\"true\"") |> should.be_true
  open |> string.contains("aria-setsize=\"200\"") |> should.be_true
  render([]) |> should.equal(closed)
}
