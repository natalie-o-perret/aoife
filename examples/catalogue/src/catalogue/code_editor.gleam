import catalogue/common
import gleam/dict
import gleam/int
import gleam/string
import lustre/attribute as a
import lustre/element/html as h
import meridian_ui/code_editor

pub type Model {
  Model(value: String, props: common.Properties)
}

pub type Msg {
  Changed(String)
  Properties(common.Properties)
}

pub fn start(component: String) {
  common.start_example(example(component))
}

pub fn example(_component: String) {
  common.define(
    Model(
      "const greeting = \"Hello, Meridian\";\nconsole.log(greeting);\n",
      dict.new(),
    ),
    update,
    Properties,
    code_editor_example,
  )
}

fn update(model: Model, msg: Msg) -> Model {
  case msg {
    Changed(value) -> Model(..model, value: value)
    Properties(props) ->
      Model(
        value: common.property(props, "value", model.value),
        props: dict.merge(model.props, props),
      )
  }
}

pub fn code_editor_example(model: Model) {
  common.stack([
    code_editor.view_with(
      "project-code",
      "Project code",
      common.property(model.props, "language", "typescript"),
      model.value,
      code_editor.Options(
        read_only: common.flag(model.props, "readonly", False),
        line_numbers: common.flag(model.props, "lineNumbers", True),
        word_wrap: common.flag(model.props, "wordWrap", False),
        minimap: common.flag(model.props, "minimap", False),
      ),
      Changed,
      [],
    ),
    h.p([a.role("status"), a.id("code-editor-status")], [
      h.text("Characters: " <> int.to_string(string.length(model.value))),
    ]),
  ])
}
