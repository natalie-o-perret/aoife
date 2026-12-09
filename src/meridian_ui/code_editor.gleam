import gleam/dynamic/decode
import lustre/attribute.{type Attribute} as a
import lustre/element.{type Element}
import lustre/element/html as h
import lustre/event

pub type Options {
  Options(read_only: Bool, line_numbers: Bool, word_wrap: Bool, minimap: Bool)
}

/// Editable, numbered lines without word wrap or a minimap.
pub fn default_options() -> Options {
  Options(False, True, False, False)
}

/// Monaco owns selection, history and the editor DOM. The caller owns the text.
/// Language IDs follow Monaco, such as `typescript`, `json` or `python`. Unknown
/// IDs fall back to plain text.
pub fn view(
  id: String,
  label: String,
  language: String,
  value: String,
  on_change: fn(String) -> msg,
  attrs: List(Attribute(msg)),
) -> Element(msg) {
  view_with(id, label, language, value, default_options(), on_change, attrs)
}

/// Set the height with `--meridian-code-editor-height`. Code stays left to right.
pub fn view_with(
  id: String,
  label: String,
  language: String,
  value: String,
  options: Options,
  on_change: fn(String) -> msg,
  attrs: List(Attribute(msg)),
) -> Element(msg) {
  h.div([a.class("meridian-code-editor"), ..attrs], [
    h.div(
      [
        a.id(id),
        a.class("meridian-code-editor-surface"),
        a.dir("ltr"),
        a.data("code-editor", encode(label, language, value, options)),
        event.on(
          "meridian-code-change",
          decode.at(["detail", "value"], decode.string) |> decode.map(on_change),
        )
          |> event.stop_propagation,
      ],
      [],
    ),
    case options.read_only {
      True -> element.none()
      False ->
        h.p([a.id(id <> "-hint"), a.class("meridian-code-editor-hint")], [
          h.text(
            "Tab indents. Press Ctrl+M, or Ctrl+Shift+M on macOS, to move focus with Tab instead.",
          ),
        ])
    },
  ])
}

@external(javascript, "./code_editor_ffi.mjs", "encode")
fn encode(
  label: String,
  language: String,
  value: String,
  options: Options,
) -> String

/// Loads the bundled Monaco engine on first use. Call it after rendering and keep
/// its idempotent cleanup function. Removing the component also disposes it.
@external(javascript, "./code_editor_ffi.mjs", "mount")
pub fn mount(id: String) -> fn() -> Nil
