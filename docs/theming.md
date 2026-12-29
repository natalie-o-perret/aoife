# Themes, appearance and assets

Set `data-theme="light"` or `data-theme="dark"` on each `.aoife` root.
Native adapters provide `Root` with `light`, `dark` and `system` preferences.
For Lustre, `theme.is_dark(preference, system_dark)` resolves System mode.
Sibling roots can use independent themes.

Styles and resets stay inside `.aoife`. Customise CSS variables on that
root, including `--accent`, `--accent-soft`, `--bg`, `--panel`, `--ink`, `--muted`,
`--border` and `--font`. Keep the bundled `fonts/` directory beside a copied
stylesheet. Manrope has an [OFL licence](../priv/fonts/OFL.txt) and a system
sans-serif fallback. Application branding, extra fonts and icons remain caller-owned.

## Language and file icons

The optional Devicon pack includes over 1,200 local language and tool logos.
`file_icon.view(filename, attrs)` recognises common source extensions, including
`.fs`, `.fsi`, `.fsx`, `.kt`, `.kts`, `.clj`, `.java`, `.cs`, `.js` and `.ts`.
Unknown types use the curated file icon. All file icons are decorative, so keep
the filename visible. `icon_pack.view(icon_pack.Devicon, "fsharp", attrs)` selects
a logo directly. The Icons catalogue can search the complete pack.

For Lustre, load `priv/icon-packs/devicon.css` beside `priv/aoife.css`.
For npm consumers:

```ts
import "@aoife/core/icon-packs/devicon.css";
```

Keep the pack's SVG directory beside its stylesheet when copying assets.
Each image downloads only when displayed. The pack's MIT attribution is included
in `icon-packs/NOTICES.md`. Logos retain their original colours and are not
recoloured by appearance presets.
Monochrome Markdown, JSON and Rust marks have a light backing to remain visible
on dark surfaces.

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

Set `data-aoife-ripples="true"` on the themed root for buttons, links,
disclosures, menu/list/tree items, tabs and native choice/toggle faces. Text fields
retain native editing. Ink stays clipped without clipping focus rings or changing
form values.

`"false"` disables ripples, including explicitly marked controls. Without this
attribute they remain opt-in through `ripple.on()`. Reduced motion and forced
colours suppress the effect. The catalogue starts with ripple disabled.

## Page scrollbars

For a full-page application, optionally put `class="aoife-page"` on `<html>`.
This gives scrollbars the shared theme and an 8px grab area. It follows
dark mode when any UI root is dark, so omit it when embedding independently themed
roots. Modern CSS nesting and `:has()` are required.

Mounted roots use OverlayScrollbars on desktop Firefox so thumbs widen from 4px
to 6px on hover, matching Chromium's native styling. Scrolling, wheel input and
keyboard movement stay native. Content is not moved into generated wrappers.
The engine loads locally on demand. Forced colours and touch-only devices keep
native scrollbars, as do text inputs, textareas and editable surfaces.
Unmounting restores native scrollbar presentation and removes observers.
