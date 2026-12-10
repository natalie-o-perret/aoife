import aoife/card
import aoife/disclosure
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h
import lustre/event

pub fn view(
  title: String,
  attrs: List(Attribute(msg)),
  actions: List(Element(msg)),
  children: List(Element(msg)),
) -> Element(msg) {
  card.section([a.class("aoife-panel"), ..attrs], [
    header(h.text(title), actions),
    h.div([a.class("aoife-panel-content")], children),
  ])
}

/// The caller owns expansion and focus when collapsing content programmatically.
/// `id` must be unique. Hidden content keeps its native form values and validity.
pub fn collapsible(
  id: String,
  title: String,
  expanded: Bool,
  on_toggle: msg,
  attrs: List(Attribute(msg)),
  actions: List(Element(msg)),
  children: List(Element(msg)),
) -> Element(msg) {
  card.section([a.class("aoife-panel"), ..attrs], [
    header(
      disclosure.toggle(id, title, expanded, [event.on_click(on_toggle)]),
      actions,
    ),
    disclosure.content(id, expanded, [a.class("aoife-panel-content")], children),
  ])
}

fn header(title: Element(msg), actions: List(Element(msg))) -> Element(msg) {
  h.header([a.class("aoife-panel-header")], [
    h.h2([a.class("aoife-panel-heading")], [title]),
    case actions {
      [] -> element.none()
      _ -> h.div([a.class("aoife-panel-actions")], actions)
    },
  ])
}
