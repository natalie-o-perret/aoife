import aoife/table
import aoife/tree_table
import gleam/list
import gleam/option.{None}
import gleam/string
import gleeunit/should
import lustre/element

pub fn tables_and_tree_tables_render_native_empty_fallbacks_test() {
  let model = table.Model("", None, [], 0, 3)
  list.each(
    [
      table.view(
        "Projects",
        model,
        fn(_) { Nil },
        [],
        [],
        fn(id) { id },
        fn(id) { id },
        [],
      ),
      table.page("Projects", model, 0, fn(_) { Nil }, [], [], fn(id) { id }, []),
      table.read_only("Projects", [], [], fn(id) { id }, []),
      tree_table.view("Files", [], fn(_) { Nil }, [], [], []),
    ],
    fn(view) {
      let html = element.to_string(view)
      html |> string.contains("No data") |> should.be_true
      html
      |> string.contains("data-aoife-table-empty=\"true\"")
      |> should.be_true
      html |> string.contains("role=\"status\"") |> should.be_true
    },
  )
}

pub fn empty_message_is_safely_encoded_as_configuration_test() {
  let html =
    table.read_only(
      "Projects",
      [table.empty_message("No <files>")],
      [],
      fn(id) { id },
      [],
    )
    |> element.to_string
  html
  |> string.contains("data-aoife-table-empty-message=\"No &lt;files&gt;\"")
  |> should.be_true
  html |> string.contains("No data") |> should.be_true
}
