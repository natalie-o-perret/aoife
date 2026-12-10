import aoife/button
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h

/// Empty `target` scrolls the page. Otherwise use the ID of a scroll container.
pub fn view(
  target: String,
  label: String,
  attrs: List(Attribute(msg)),
) -> Element(msg) {
  button.view(
    [a.class("aoife-scroll-top"), a.data("aoife-scroll-top", target), ..attrs],
    [h.text(label)],
  )
}
