import gleam/dict.{type Dict}
import gleam/dynamic/decode
import lustre
import lustre/attribute as a
import lustre/effect
import lustre/element.{type Element}
import lustre/element/html as h
import lustre/event

pub type Example(model, msg) {
  Example(
    initial: model,
    update: fn(model, msg) -> #(model, effect.Effect(msg)),
    view: fn(model) -> Element(msg),
  )
}

pub fn create(
  initial: model,
  update: fn(model, msg) -> model,
  on_properties: fn(Dict(String, String)) -> msg,
  view: fn(model) -> Element(msg),
) -> Example(model, msg) {
  create_with_effect(
    initial,
    fn(model, msg) { #(update(model, msg), effect.none()) },
    on_properties,
    view,
  )
}

pub fn create_with_effect(
  initial: model,
  update: fn(model, msg) -> #(model, effect.Effect(msg)),
  on_properties: fn(Dict(String, String)) -> msg,
  view: fn(model) -> Element(msg),
) -> Example(model, msg) {
  Example(initial, update, fn(model) {
    h.div(
      [
        a.id("demo-root"),
        a.class("meridian-ui demo-root"),
        event.on(
          "meridian-properties",
          decode.at(["detail"], decode.dict(decode.string, decode.string))
            |> decode.map(on_properties),
        ),
      ],
      [view(model)],
    )
  })
}

pub fn run(example: Example(model, msg)) -> Nil {
  let app =
    lustre.application(
      fn(_) { #(example.initial, effect.none()) },
      example.update,
      example.view,
    )
  let assert Ok(_) = lustre.start(app, "#demo", Nil)
  Nil
}
