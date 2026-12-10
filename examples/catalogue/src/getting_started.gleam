import aoife/button
import lustre/attribute as a
import lustre/element.{type Element}
import lustre/element/html as h
import lustre/event

pub fn view(on_save: msg) -> Element(msg) {
  h.div(
    [
      a.id("app-ui"),
      a.class("aoife"),
      a.data("theme", "light"),
    ],
    [
      button.primary([event.on_click(on_save)], [h.text("Save")]),
    ],
  )
}
