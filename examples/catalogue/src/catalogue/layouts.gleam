import catalogue/common
import gleam/dict
import gleam/dynamic/decode
import gleam/list
import lustre/attribute as a
import lustre/effect
import lustre/element.{type Element}
import lustre/element/html as h
import lustre/event as e
import meridian_ui/app_layout
import meridian_ui/button
import meridian_ui/icon
import meridian_ui/shell

pub type Model {
  Model(
    open: Bool,
    mobile: Bool,
    dark: Bool,
    page: String,
    props: common.Properties,
  )
}

pub type Msg {
  Toggle
  Close
  Page(String)
  Viewport(Bool)
  Theme(Bool)
  Properties(common.Properties)
}

pub fn start(component: String) {
  common.start_example(example(component))
}

pub fn example(_component: String) {
  let mobile = app_layout.is_mobile()
  common.define_with_effect(
    Model(!mobile, mobile, False, "Overview", dict.new()),
    update,
    Properties,
    app_layout_example,
  )
}

fn update(model: Model, msg: Msg) {
  case msg {
    Toggle -> {
      let open = !model.open
      #(
        Model(..model, open:),
        effect.after_paint(fn(_, _) {
          case open && model.mobile {
            True -> shell.focus_navigation("layout-demo")
            False -> shell.focus_menu("layout-demo")
          }
        }),
      )
    }
    Close -> #(
      Model(..model, open: False),
      effect.after_paint(fn(_, _) { shell.focus_menu("layout-demo") }),
    )
    Page(page) -> #(
      Model(..model, page:, open: model.open && !model.mobile),
      case model.mobile {
        True -> effect.after_paint(fn(_, _) { shell.focus_menu("layout-demo") })
        False -> effect.none()
      },
    )
    Viewport(mobile) -> #(Model(..model, mobile:, open: !mobile), effect.none())
    Theme(dark) -> #(Model(..model, dark:), effect.none())
    Properties(props) -> #(
      Model(
        ..model,
        props: dict.merge(model.props, props),
        open: common.flag(props, "open", model.open),
      ),
      effect.none(),
    )
  }
}

pub fn app_layout_example(model: Model) -> Element(Msg) {
  app_layout.view(
    "layout-demo",
    model.dark,
    model.open,
    model.mobile,
    Close,
    [
      e.on(
        "meridian-layout-theme",
        decode.at(["detail"], decode.bool) |> decode.map(Theme),
      ),
      e.on(
        "meridian-layout-viewport",
        decode.at(["detail"], decode.bool) |> decode.map(Viewport),
      ),
    ],
    shell.Content(
      topbar: [
        h.div([a.class("topbar-start")], [
          shell.menu_button(
            "layout-demo",
            model.open,
            Toggle,
            icon.view(icon.Menu, []),
            icon.view(icon.Close, []),
          ),
          h.strong([], [
            h.text(common.property(model.props, "title", "Application")),
          ]),
        ]),
        button.icon(
          [a.aria_label("Toggle preview theme"), e.on_click(Theme(!model.dark))],
          [
            icon.view(
              case model.dark {
                True -> icon.Sun
                False -> icon.Moon
              },
              [],
            ),
          ],
        ),
      ],
      sidebar: [
        h.div([a.class("sidebar-heading")], [
          h.text("Workspace"),
          shell.close_button(Close, icon.view(icon.Close, [])),
        ]),
        h.nav(
          [a.aria_label("Workspace")],
          list.map(["Overview", "Activity", "Settings"], fn(page) {
            button.text(
              [
                e.on_click(Page(page)),
                a.attribute("aria-current", case model.page == page {
                  True -> "page"
                  False -> "false"
                }),
              ],
              [h.text(page)],
            )
          }),
        ),
      ],
      main: [
        h.h1([], [h.text(model.page)]),
        h.p([], [
          h.text(
            "The app bar stays full-width. The drawer pushes content on desktop and overlays it on mobile.",
          ),
        ]),
      ],
      footer: case common.flag(model.props, "footer", True) {
        True -> [h.text("Built with Meridian UI")]
        False -> []
      },
    ),
  )
}
