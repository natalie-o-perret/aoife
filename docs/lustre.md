# Use Meridian with Lustre

Add the Git dependency to `gleam.toml`:

```toml
[dependencies]
meridian_ui = { git = "https://github.com/natalie-o-perret/meridian.git", ref = "main" }
```

Use an immutable commit instead of `main` for reproducible applications, then run
`gleam deps download`. Copy `build/packages/meridian_ui/priv/meridian-ui.css` and
its sibling `fonts/` directory to your public assets. Load Meridian before your
application styles.

```gleam
import lustre/attribute as a
import lustre/element/html as h
import lustre/event
import meridian_ui/button
import meridian_ui/card

pub fn view(on_save) {
  h.div([a.class("meridian-ui"), a.data("theme", "light")], [
    card.section([a.aria_label("Settings")], [
      button.primary([event.on_click(on_save)], [h.text("Save")]),
    ]),
  ])
}
```

Components accept ordinary Lustre attributes and children. Native form events,
disabled controls and submission retain their browser semantics. Buttons default
to `type="button"`, overridable with `a.type_("submit")`.

Mount keyboard, pointer and overlay interactions after the themed root renders.
Keep its disposer and release it when the application removes the root. See
[layout and lifecycle](layout.md) for effects, focus return and responsive shells.

The [component guide](lustre-components.md) explains state ownership and native
fallbacks. The [coverage reference](../COMPONENTS.md) lists the complete API.
