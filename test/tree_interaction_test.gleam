import gleam/string
import gleeunit/should
import lustre/element
import lustre/element/html as h
import meridian_ui/selection
import meridian_ui/tree

pub fn branch_activation_keeps_selection_and_expansion_atomic_test() {
  tree.Model([], [])
  |> tree.update(tree.Activate("src"), selection.Single)
  |> should.equal(tree.Model(["src"], ["src"]))
}

pub fn interaction_attributes_configure_the_real_tree_test() {
  let html =
    h.div(tree.interaction(False, tree.SingleClick), [])
    |> element.to_string
  string.contains(html, "data-tree-toggles=\"false\"") |> should.be_true
  string.contains(html, "data-tree-expand-on=\"single\"") |> should.be_true
}
