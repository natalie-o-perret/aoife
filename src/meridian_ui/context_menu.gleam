import gleam/dynamic/decode
import gleam/int
import gleam/list
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h
import lustre/event
import meridian_ui/menu

pub type Position {
  Position(x: Int, y: Int)
}

/// Wrap only the region whose native context menu should be replaced.
pub fn view(
  id: String,
  label: String,
  visible: Bool,
  position: Position,
  on_open: fn(Position) -> msg,
  on_close: msg,
  open: List(String),
  on_action: fn(menu.Action(msg)) -> msg,
  attrs: List(Attribute(msg)),
  children: List(Element(msg)),
  items: List(menu.Item(msg)),
) -> Element(msg) {
  let items = available(items)
  h.div(
    [
      a.data("meridian-context", id),
      a.data("context-empty", case items {
        [] -> "true"
        _ -> "false"
      }),
      event.on(
        "meridian-context",
        decode.at(["detail"], {
          use x <- decode.field("x", decode.int)
          use y <- decode.field("y", decode.int)
          decode.success(on_open(Position(x, y)))
        }),
      )
        |> event.stop_propagation,
      ..attrs
    ],
    [
      h.div([], children),
      case items {
        [] -> element.none()
        _ ->
          menu.popup(
            id,
            label,
            visible,
            on_close,
            open,
            on_action,
            [
              a.data("context-x", int.to_string(position.x)),
              a.data("context-y", int.to_string(position.y)),
            ],
            items,
          )
      },
    ],
  )
}

fn available(items: List(menu.Item(msg))) -> List(menu.Item(msg)) {
  items
  |> list.filter_map(fn(item) {
    case item {
      menu.Command(_, _, True, _) | menu.Submenu(_, _, True, _) -> Error(Nil)
      menu.Submenu(id, label, False, children) ->
        case available(children) {
          [] -> Error(Nil)
          children -> Ok(menu.Submenu(id, label, False, children))
        }
      _ -> Ok(item)
    }
  })
  |> list.fold([], fn(kept, item) {
    case item, kept {
      menu.Separator, [] | menu.Separator, [menu.Separator, ..] -> kept
      _, _ -> [item, ..kept]
    }
  })
  |> list.drop_while(fn(item) { item == menu.Separator })
  |> list.reverse
}
