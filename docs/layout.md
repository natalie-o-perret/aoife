# Panels, shells and lifecycle

`panel.view(title, attrs, actions, children)` gives a card a heading and independent
header actions. `panel.collapsible(id, title, expanded, on_toggle, attrs, actions,
children)` adds a native non-submit toggle and a labelled content region. The
caller owns expansion.

`fieldset.view(legend, attrs, children)` preserves native grouping.
`fieldset.collapsible(id, legend, expanded, on_toggle, attrs, children)` adds the
same controlled disclosure. A disabled fieldset disables its controls except
those in the first legend, so the legend toggle remains operable.

Use unique IDs. Collapsing retains DOM, values and validation constraints. If an
application programmatically hides a focused control, move focus to a relevant
visible control.

`scroll_area.view(label, attrs, children)` provides a named, focusable native
scroll region. Keyboard, wheel and touch behaviour remain native. Its default
maximum height is `20rem`, adjustable with CSS. `test/panels.html` demonstrates
independent instances after a build.

## Responsive shell

`shell.view` receives a root ID, resolved theme, menu state, dismiss message,
attributes and `shell.Content` slots for topbar, sidebar, content and footer.
All slot content and state belong to the caller.

Use `shell.menu_button` with that ID, include `shell.close_button` in navigation,
and close the menu when a link is activated. Icons are ordinary decorative Lustre
elements. The shell reserves `<id>-main`, `<id>-navigation` and `<id>-tooltip`.
It supplies a skip link, mobile modal semantics, inert background and scroll lock.

Call `meridian_ui.mount(id, on_system_theme, on_desktop)` in a `before_paint`
effect after the root renders. The desktop callback closes the mobile menu.
Use `shell.focus_navigation(id)` after opening and `shell.focus_menu(id)` after
closing, from `after_paint` effects.

Mount installs delegated interactions, tooltips, focus handling and media
listeners. It returns an idempotent disposer. Call it before shutting down a
mounted application. Removed roots also dispose listeners, pending tooltip work
and tooltip elements. Remounting replaces the old listeners. These browser hooks
do not target SSR or Shadow DOM.

## App-bar layout

`app_layout.view(id, dark, open, mobile, on_close, attrs, content)` uses the same
slots and menu buttons. Its bar spans the viewport, with a drawer beneath it.
The drawer pushes desktop content and overlays mobile content. The bar remains
inside the mobile focus scope. Motion respects reduced-motion preferences.

Initialise `mobile` with `app_layout.is_mobile()`, then use
`meridian_ui.mount_responsive` instead of `mount` to track the 800px breakpoint.
Keep open state in the app, close on mobile navigation, and return focus with
`shell.focus_menu(id)`.

Do not run the legacy mount over DOM owned by React, Vue, Angular or Reagent.
Those integrations use their native bindings or the explicit [View boundary](frameworks.md#shared-component-trees).
