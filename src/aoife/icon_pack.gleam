import gleam/list
import gleam/string
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h

/// Exhaustive packs beside the curated `aoife/icon` set: about 6,900
/// Tabler line icons, Fluent emoji and Devicon language/tool logos.
/// Link `icon-packs/tabler.css`, `emoji.css` or `devicon.css` from `priv`,
/// next to `aoife.css`. Each icon file only downloads when it's shown.
pub type Pack {
  Tabler
  Emoji
  Devicon
}

/// Decorative icon by pack name, such as `view(Tabler, "rocket", [])`.
/// Line icons follow the text colour. Emoji keep their own colours.
pub fn view(
  pack: Pack,
  name: String,
  attrs: List(Attribute(msg)),
) -> Element(msg) {
  h.span([a.aria_hidden(True), ..base(pack, name, attrs)], [])
}

/// Meaningful icon with its own accessible name.
pub fn labelled(
  pack: Pack,
  name: String,
  label: String,
  attrs: List(Attribute(msg)),
) -> Element(msg) {
  h.span([a.role("img"), a.aria_label(label), ..base(pack, name, attrs)], [])
}

fn base(
  pack: Pack,
  name: String,
  attrs: List(Attribute(msg)),
) -> List(Attribute(msg)) {
  let #(id, colour) = case pack {
    Tabler -> #("tabler", False)
    Emoji -> #("emoji", True)
    Devicon -> #("devicon", True)
  }
  // Names become class names, so only pack-name characters survive.
  let name =
    string.to_graphemes(string.lowercase(name))
    |> list.filter(fn(char) {
      char == "-"
      || string.contains("abcdefghijklmnopqrstuvwxyz0123456789", char)
    })
    |> string.concat
  [
    a.class("aoife-pack-icon aoife-pack-" <> id <> "-" <> name),
    case colour {
      True -> a.data("colour", "true")
      False -> a.none()
    },
    ..attrs
  ]
}
