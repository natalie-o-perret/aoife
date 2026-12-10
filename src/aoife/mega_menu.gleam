import aoife/disclosure
import aoife/icon
import aoife/internal/link
import aoife/url.{type Url}
import gleam/list
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h

pub type Link {
  Link(label: String, destination: Url)
}

pub type Column {
  Column(label: String, links: List(Link))
}

/// Navigation uses native details and links, not application-menu ARIA roles.
pub fn view(
  label: String,
  attrs: List(Attribute(msg)),
  columns: List(Column),
) -> Element(msg) {
  h.nav([a.class("aoife-mega-menu"), a.aria_label(label), ..attrs], [
    h.details([], [
      disclosure.summary(label, []),
      h.div(
        [a.class("aoife-mega-columns")],
        list.map(columns, fn(column) {
          h.section([a.aria_label(column.label)], [
            h.h3([], [h.text(column.label)]),
            h.ul(
              [a.role("list")],
              list.map(column.links, fn(item) {
                h.li([], [
                  link.view(item.destination, [], [
                    h.text(item.label),
                    icon.view(icon.ChevronRight, []),
                  ]),
                ])
              }),
            ),
          ])
        }),
      ),
    ]),
  ])
}
