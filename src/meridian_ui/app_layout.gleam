import gleam/dynamic/decode
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h
import lustre/event
import meridian_ui/shell

@external(javascript, "./browser_ffi.mjs", "isMobile")
pub fn is_mobile() -> Bool

/// A full-width app bar with an animated drawer clipped beneath it.
/// The caller owns open and mobile state. Use `mount_responsive` for viewport changes.
pub fn view(
  id: String,
  dark: Bool,
  open: Bool,
  mobile: Bool,
  on_close: msg,
  attrs: List(Attribute(msg)),
  content: shell.Content(msg),
) -> Element(msg) {
  let modal = mobile && open
  let inert = case modal {
    True -> [a.attribute("inert", "")]
    False -> []
  }
  h.div(
    [
      a.id(id),
      a.class("meridian-ui app-layout"),
      a.classes([#("drawer-open", open), #("menu-open", modal)]),
      a.data("theme", case dark {
        True -> "dark"
        False -> "light"
      }),
      ..attrs
    ],
    [
      h.a([a.href("#" <> id <> "-main"), a.class("skip-link"), ..inert], [
        h.text("Skip to content"),
      ]),
      h.div(
        [
          a.class("sidebar"),
          event.on(
            "keydown",
            decode.at(["key"], decode.string)
              |> decode.then(fn(key) {
                case key {
                  "Escape" if modal -> decode.success(on_close)
                  _ -> decode.failure(on_close, "Escape")
                }
              }),
          ),
          ..case modal {
            True -> [
              a.role("dialog"),
              a.aria_label("Navigation"),
              a.attribute("aria-modal", "true"),
            ]
            False -> []
          }
        ],
        [
          h.header([a.class("topbar")], content.topbar),
          h.aside(
            [
              a.id(id <> "-navigation"),
              a.class("drawer-panel"),
              ..case open {
                True -> []
                False -> [a.attribute("inert", "")]
              }
            ],
            [h.div([a.class("sidebar-content")], content.sidebar)],
          ),
        ],
      ),
      h.div(
        [
          a.class("drawer-backdrop"),
          a.aria_hidden(True),
          event.on_click(on_close),
        ],
        [],
      ),
      h.main([a.id(id <> "-main"), a.tabindex(-1), ..inert], content.main),
      h.footer([a.class("site-footer"), ..inert], content.footer),
    ],
  )
}
