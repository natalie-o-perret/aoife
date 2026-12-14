import aoife/hierarchy.{Node}
import aoife/selection
import aoife/tree
import gleam/string
import gleeunit/should
import lustre/element

pub fn custom_glyphs_keep_quotes_backslashes_and_controls_inside_css_strings_test() {
  let html =
    tree.view(
      "Glyphs",
      selection.Single,
      tree.Model([], []),
      fn(_) { Nil },
      tree.glyphs("\"\\\n\r\u{000c}\u{0000}", "⊟"),
      [Node("folder", "Folder", False, [Node("leaf", "Leaf", False, [])])],
    )
    |> element.to_string
  html |> string.contains("--tree-expand-symbol") |> should.be_true
  html |> string.contains("\\&quot;") |> should.be_true
  html |> string.contains("\\\\") |> should.be_true
  html |> string.contains("\\a ") |> should.be_true
  html |> string.contains("\\d ") |> should.be_true
  html |> string.contains("\\c ") |> should.be_true
  html |> string.contains("\u{fffd}") |> should.be_true
  html |> string.contains("⊟") |> should.be_true
  html |> string.contains("\n") |> should.be_false
}
