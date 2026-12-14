import aoife/column_order
import gleeunit/should

pub fn arranging_columns_keeps_new_columns_and_ignores_stale_ids_test() {
  column_order.arrange(["name", "kind", "id"], ["id", "missing", "id"], fn(id) {
    id
  })
  |> should.equal(["id", "name", "kind"])
}

pub fn moving_columns_preserves_cell_data_and_clamps_the_destination_test() {
  let items = [#("name", 42), #("kind", 7), #("id", 9)]
  let key = fn(item: #(String, Int)) { item.0 }
  column_order.move(items, "name", 2, key)
  |> should.equal([#("kind", 7), #("id", 9), #("name", 42)])
  column_order.move(items, "id", -1, key)
  |> should.equal([#("id", 9), #("name", 42), #("kind", 7)])
  column_order.move(items, "name", 99, key)
  |> should.equal([#("kind", 7), #("id", 9), #("name", 42)])
  column_order.move(items, "missing", 0, key) |> should.equal(items)
}
