import aoife/hierarchy.{Node}
import aoife/internal/tree_table_view
import gleam/dict
import gleeunit/should

pub fn ancestor_guides_continue_only_for_ancestors_with_following_siblings_test() {
  let entries =
    hierarchy.entries(
      [
        Node("first", "First", False, [
          Node("branch", "Branch", False, [Node("leaf", "Leaf", False, [])]),
          Node("sibling", "Sibling", False, []),
        ]),
        Node("last", "Last", False, [Node("last-leaf", "Last leaf", False, [])]),
      ],
      ["first", "branch", "last"],
    )
  let guides = tree_table_view.guides(entries)
  dict.get(guides, "first") |> should.equal(Ok([]))
  dict.get(guides, "branch") |> should.equal(Ok([0]))
  dict.get(guides, "leaf") |> should.equal(Ok([1, 0]))
  dict.get(guides, "sibling") |> should.equal(Ok([0]))
  dict.get(guides, "last-leaf") |> should.equal(Ok([]))
}
