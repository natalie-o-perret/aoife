import aoife/button
import aoife/orientation.{type Orientation}
import gleam/list
import gleam/result
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h
import lustre/event

pub type Activation {
  Automatic
  Manual
}

pub type Tab(msg) {
  Tab(
    id: String,
    label: String,
    disabled: Bool,
    on_select: msg,
    attrs: List(Attribute(msg)),
    children: List(Element(msg)),
  )
}

pub fn view(
  id: String,
  label: String,
  active: String,
  direction: Orientation,
  activation: Activation,
  attrs: List(Attribute(msg)),
  tabs: List(Tab(msg)),
) -> Element(msg) {
  let enabled = list.filter(tabs, fn(tab) { !tab.disabled })
  let selected =
    list.find(enabled, fn(tab) { tab.id == active })
    |> result.or(list.first(enabled))
    |> result.map(fn(tab) { tab.id })
    |> result.unwrap("")
  h.div(
    [
      a.id(id),
      a.class("aoife-tabs"),
      a.data("orientation", orientation.name(direction)),
      ..attrs
    ],
    [
      h.div(
        [
          a.class("aoife-tab-list"),
          a.role("tablist"),
          a.aria_label(label),
          a.aria_orientation(orientation.name(direction)),
          a.data("aoife-keys", "tabs"),
          a.data("activation", case activation {
            Automatic -> "automatic"
            Manual -> "manual"
          }),
        ],
        list.map(tabs, fn(tab) {
          button.view(
            [
              a.id(id <> "-tab-" <> tab.id),
              a.class("aoife-tab"),
              a.role("tab"),
              a.aria_controls(id <> "-panel-" <> tab.id),
              a.aria_selected(tab.id == selected),
              a.tabindex(case tab.id == selected {
                True -> 0
                False -> -1
              }),
              a.disabled(tab.disabled),
              a.data("aoife-item", "true"),
              event.on_click(tab.on_select),
              ..tab.attrs
            ],
            [h.text(tab.label)],
          )
        }),
      ),
      h.div(
        [a.class("aoife-tab-panels")],
        list.map(tabs, fn(tab) {
          h.div(
            [
              a.id(id <> "-panel-" <> tab.id),
              a.class("aoife-tab-panel"),
              a.role("tabpanel"),
              a.aria_labelledby(id <> "-tab-" <> tab.id),
              a.tabindex(0),
              a.hidden(tab.id != selected),
            ],
            tab.children,
          )
        }),
      ),
    ],
  )
}
