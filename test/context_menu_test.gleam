import gleam/string
import gleeunit/should
import lustre/element
import lustre/element/html as h
import meridian_ui/context_menu
import meridian_ui/menu

fn render(items) {
  context_menu.view(
    "actions",
    "Actions",
    True,
    context_menu.Position(0, 0),
    fn(_) { Nil },
    Nil,
    [],
    fn(_) { Nil },
    [],
    [h.text("Target")],
    items,
  )
  |> element.to_string
}

pub fn unavailable_actions_do_not_leave_an_empty_popup_test() {
  let html =
    render([
      menu.Command("locked", "Delete", True, Nil),
      menu.Submenu("empty", "More", False, [menu.Command("no", "No", True, Nil)]),
    ])
  string.contains(html, "data-context-empty=\"true\"") |> should.be_true
  string.contains(html, "data-meridian-overlay") |> should.be_false
  string.contains(html, "Target") |> should.be_true
}

pub fn only_available_actions_and_useful_separators_are_rendered_test() {
  let html =
    render([
      menu.Separator,
      menu.Command("locked", "Delete", True, Nil),
      menu.Separator,
      menu.Submenu("more", "More", False, [
        menu.Command("hidden", "Hidden", True, Nil),
        menu.Command("rename", "Rename", False, Nil),
      ]),
      menu.Separator,
    ])
  string.contains(html, "Rename") |> should.be_true
  string.contains(html, "Delete") |> should.be_false
  string.contains(html, "Hidden") |> should.be_false
  string.contains(html, "separator") |> should.be_false
}
