import aoife/orientation.{type Orientation}
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h

/// Mark each toolbar control with `item()`. Native text editing keys stay native.
pub fn view(
  label: String,
  direction: Orientation,
  attrs: List(Attribute(msg)),
  children: List(Element(msg)),
) -> Element(msg) {
  h.div(
    [
      a.class("aoife-toolbar"),
      a.role("toolbar"),
      a.aria_label(label),
      a.aria_orientation(orientation.name(direction)),
      a.data("aoife-keys", "toolbar"),
      ..attrs
    ],
    children,
  )
}

pub fn item() -> Attribute(msg) {
  a.data("aoife-item", "true")
}

pub fn group(
  label: String,
  attrs: List(Attribute(msg)),
  children: List(Element(msg)),
) -> Element(msg) {
  h.div(
    [
      a.class("aoife-toolbar-group"),
      a.role("group"),
      a.aria_label(label),
      ..attrs
    ],
    children,
  )
}
