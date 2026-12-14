import aoife/frozen_columns
import gleeunit/should

pub fn frozen_groups_preserve_order_and_start_wins_test() {
  frozen_columns.arrange(
    ["a", "b", "c", "d"],
    ["c", "missing", "a"],
    ["b", "a"],
    fn(id) { id },
  )
  |> should.equal(["a", "c", "d", "b"])
}
