# Native forms and selection

`field.input`, `number`, `colour`, `textarea`, `select` and `option` preserve native
values and events. Number fields keep strings instead of parsing money. Bounds,
steps, required/read-only/disabled states use browser constraint validation.
Validate submitted values again at the application boundary.

`field.textarea(attrs, value)` uses native CSS autosizing where supported and
otherwise remains manually resizable. `slider.view(attrs)` is a single native
range. `slider.range` uses two labelled native thumbs and prevents crossing.
Currency/localised number formatting is not provided.

`radio.view(label, attrs)` uses native radio groups. Use the same `name` for
related radios. Switches remain native checkboxes. Unchecked and disabled fields
are omitted from native form data.

`toggle_button.view(pressed, attrs, children)` exposes `aria-pressed`. Keep the
label stable and state caller-owned. Add an application-owned hidden input if a
submission needs that state. It is not itself a successful form control.

`password.view(id, label, visible, on_toggle, attrs)` leaves text and reveal state
in the caller. IDs must be unique. Disabling the input also disables reveal.
Meridian does not invent a password-strength policy.

## Groups, labels and validation

Use `field.group` for inputs, addons and interactive buttons. It owns the shared
focus border. `field.fluid` fills the container. `field.icon` and
`field.trailing_icon` place decorative icons, not interactive addons.

Floating and inset labels reference the actual control ID. A single-space
placeholder lets an empty floating label remain inside its input:

```gleam
import lustre/attribute as a
import lustre/event
import meridian_ui/field

pub fn title_input(value, on_change) {
  field.floating("project-title", "Project title", [], field.input([
    a.id("project-title"),
    a.placeholder(" "),
    a.value(value),
    event.on_input(on_change),
  ]))
}
```

Long labels truncate visually, not in their accessible names. Use
`field.floating_label` when an implicit wrapping label is suitable. Reset
controlled values in the model, not only through a native form reset.

`validation.check(form_id)` reads constraints without opening native validation
bubbles. Use unique IDs, caller-owned `validation.FieldError` values,
`validation.attributes` and `validation.message`. Keep other hints in
`aria-describedby`. A form that renders its own errors can use `novalidate`.
Always validate again on the server.

## Selection and structured input

Listbox preserves native multiple selection, typeahead and repeated form values.
Enhanced select search does not clear a selected value merely because it is
filtered out. Select buttons and ratings use native radios or checkboxes.
Apply `select_button.Action` and `cascade_select.Action` to the latest model.

`input_tags.update(latest_model, action)` handles tags. Enter/comma commits a
trimmed unique value. Empty-draft Backspace removes the last tag. Non-empty drafts
participate in submission. Use current state during rapid actions and submission.

OTP input remains one native string, preserving leading zeroes, paste and autofill.
`key_filter.pattern` adds validity without deleting input or breaking composition.
Autocomplete keeps a native datalist fallback. Mounted single selects use native
styled pickers where supported, otherwise a themed keyboard-accessible listbox.
Multiple/listbox selects and unmounted controls retain native UI.

Autocomplete typing opens matches. Clearing closes them. ArrowUp/Down can browse
all suggestions. Focus or click alone does not open them. Lists fit above or below
the input rather than covering it. The caller replaces asynchronous suggestions.
Native values, submission and keyboard editing stay intact.

Cascade selection consumes validated `hierarchy.Node` values and submits enabled
leaves. Changing a parent truncates old descendants. Date values remain native ISO
strings. Date/time values are local and zone-less unless a zoned helper is used.
Knob retains its native range in forced-colour mode.

Rich options may contain non-interactive badges. Supply `label` for text fallback,
avoid IDs because content is cloned, and keep search/submission tied to the native
option label/value. `select.view_with` receives the original `select.Option`.

See [additional controls](lustre-components.md#additional-native-controls) for
date/time ranges, colour dialogs and bounded rating. `test/forms.html` demonstrates
independent forms after building the library.
