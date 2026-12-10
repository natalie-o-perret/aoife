import aoife/slider
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h
import lustre/event

/// Native range values, steps, keyboard access and form semantics with a pointer dial.
pub fn view(
  label: String,
  value: String,
  on_change: fn(String) -> msg,
  attrs: List(Attribute(msg)),
) -> Element(msg) {
  h.label(
    [
      a.class("aoife-knob"),
      a.data("aoife-knob", "true"),
      a.data("value", value),
    ],
    [
      h.span([], [h.text(label)]),
      h.span([a.class("aoife-knob-control")], [
        slider.view([
          a.class("aoife-knob-input"),
          a.aria_label(label),
          a.value(value),
          a.data("aoife-knob-input", "true"),
          event.on_input(on_change),
          ..attrs
        ]),
        h.span([a.class("aoife-knob-face"), a.aria_hidden(True)], [
          h.span([a.data("knob-value", "true")], [h.text(value)]),
        ]),
      ]),
    ],
  )
}
