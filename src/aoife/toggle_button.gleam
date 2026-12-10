import aoife/button
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}

/// Keep the label stable. The caller updates `pressed` through native click events.
pub fn view(
  pressed: Bool,
  attrs: List(Attribute(msg)),
  children: List(Element(msg)),
) -> Element(msg) {
  button.view(
    [
      a.class("aoife-toggle-button"),
      a.aria_pressed(case pressed {
        True -> "true"
        False -> "false"
      }),
      ..attrs
    ],
    children,
  )
}
