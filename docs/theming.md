# Themes, appearance and assets

Set `data-theme="light"` or `data-theme="dark"` on each `.meridian-ui` root.
Native adapters provide `Root` with `light`, `dark` and `system` preferences.
For Lustre, `theme.is_dark(preference, system_dark)` resolves System mode.
Sibling roots can use independent themes.

Styles and resets stay inside `.meridian-ui`. Customise CSS variables on that
root, including `--accent`, `--accent-soft`, `--bg`, `--panel`, `--ink`, `--muted`,
`--border` and `--font`. Keep the bundled `fonts/` directory beside a copied
stylesheet. Manrope has an [OFL licence](../priv/fonts/OFL.txt) and a system
sans-serif fallback. Application branding, extra fonts and icons remain caller-owned.

Cards have 24px default padding. Panels with their own headers manage content
spacing separately. Override these values with application CSS when needed.

## Appearance presets

Set `data-style` to `rounded`, `square`, `playful` or `fantasy`. Rounded is the
default. Controls, panels and decorative icons share the preset. Native radio
controls and colour swatches remain circular. Joined action groups retain square
inner edges.

Square uses crisp corners and strokes. Playful uses softer shapes and tinted
icons. Fantasy adds asymmetric corners and duotone icons. These are shared tokens,
not separate component implementations. Override `--radius`, `--radius-small` or
the `--icon-*` variables for application-specific treatment.

The catalogue palette derives readable foreground/background shades from primary
and secondary colours. Its palette button contains surface swatches, appearance
choices, custom colours and ripple settings. Preferences sync across embedded
and standalone previews.

## Optional ripple

Set `data-meridian-ripples="true"` on the themed root for buttons, links,
disclosures, menu/list/tree items, tabs and native choice/toggle faces. Text fields
retain native editing. Ink stays clipped without clipping focus rings or changing
form values.

`"false"` disables ripples, including explicitly marked controls. Without this
attribute they remain opt-in through `ripple.on()`. Reduced motion and forced
colours suppress the effect. The catalogue starts with ripple disabled.

## Page scrollbars

For a full-page application, optionally put `class="meridian-page"` on `<html>`.
This gives native scrollbars the shared theme and an 8px grab area. It follows
dark mode when any UI root is dark, so omit it when embedding independently themed
roots. Modern CSS nesting and `:has()` are required.

Scrollbar visibility follows browser/OS preferences. Meridian does not replace
native scrolling with a simulated overlay scrollbar.
