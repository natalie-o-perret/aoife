import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h

pub fn message(text: String) -> Attribute(msg) {
  a.data("aoife-table-empty-message", text)
}

pub fn view() -> Element(msg) {
  h.p([a.role("status"), a.data("aoife-table-empty", "true")], [
    h.text("No data"),
  ])
}
