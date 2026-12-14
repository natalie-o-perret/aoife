import aoife/table
import gleam/option.{None}
import gleam/string
import gleeunit/should
import lustre/element

pub fn select_page_preserves_other_pages_and_deduplicates_test() {
  let model = table.Model("", None, ["other", "a"], 2, 3)
  let selected = table.update(model, table.SelectAll(["a", "b", "b"]))
  selected.selected |> should.equal(["other", "a", "b"])
  table.request(selected) |> should.equal(table.request(model))
  table.update(selected, table.SelectAll(["a", "b"])).selected
  |> should.equal(["other"])
  table.update(model, table.SelectAll([])) |> should.equal(model)
}

pub fn page_selection_is_mixed_and_empty_selection_is_disabled_test() {
  let model = table.Model("", None, ["a"], 0, 3)
  let html =
    table.page(
      "Projects",
      model,
      2,
      fn(_) { Nil },
      [],
      ["a", "b"],
      fn(id) { id },
      [],
    )
    |> element.to_string
  html |> string.contains("Select all Projects on this page") |> should.be_true
  html |> string.contains("aria-checked=\"mixed\"") |> should.be_true
  table.page("Projects", model, 0, fn(_) { Nil }, [], [], fn(id) { id }, [])
  |> element.to_string
  |> string.contains("disabled")
  |> should.be_true
}
