# Lustre component guide

Start with [Lustre setup](lustre.md), then use the component families below.
The [coverage reference](../COMPONENTS.md) lists all 106 catalogue entries and their
APIs. State, authorisation, persistence and networking remain caller-owned.

## Components

| Module                      | Exports                                                          |
| --------------------------- | ---------------------------------------------------------------- |
| `meridian_ui/button`        | `view`, `primary`, `text`, `icon`                                |
| `meridian_ui/card`          | `section`, `article`                                             |
| `meridian_ui/badge`         | `view` with `Success`, `Warning`, `Danger`, `Accent`             |
| `meridian_ui/field`         | Native fields, labels, icons, addons, groups and fluid layouts   |
| `meridian_ui/checkbox`      | `view` with an accessible label and optional hint text           |
| `meridian_ui/tooltip`       | `hint` attribute, activated by `meridian_ui.mount`               |
| `meridian_ui/theme`         | Light/Dark/System cycle, OS preference and keyed persistence     |
| `meridian_ui/shell`         | Responsive shell, menu/close buttons and scoped focus helpers    |
| `meridian_ui/skeleton`      | Decorative loading placeholders and circles                      |
| `meridian_ui/spinner`       | Labelled determinate and indeterminate progress rings            |
| `meridian_ui/progress`      | Native percentage bars and unknown-duration loading bars         |
| `meridian_ui/message`       | Status messages, tones and controlled dismissal                  |
| `meridian_ui/avatar`        | Named initials, images, custom content and groups                |
| `meridian_ui/chip`          | Content chips with optional labelled removal                     |
| `meridian_ui/divider`       | Native, vertical and labelled separators                         |
| `meridian_ui/radio`         | Labelled native radio inputs                                     |
| `meridian_ui/toggle_switch` | Native checkbox with switch semantics                            |
| `meridian_ui/toggle_button` | Native button with controlled pressed state                      |
| `meridian_ui/slider`        | Native scalar range input                                        |
| `meridian_ui/password`      | Labelled masked field and controlled reveal                      |
| `meridian_ui/panel`         | Headed panels, independent actions and controlled collapse       |
| `meridian_ui/fieldset`      | Native grouping, legends, disabled state and controlled collapse |
| `meridian_ui/scroll_area`   | Labelled, keyboard-focusable native scrolling                    |

The [coverage ledger](../COMPONENTS.md) lists the complete catalogue. Additional
families live in their own modules:

- Forms: `autocomplete`, `cascade_select`, `date_picker`, `input_mask`, `input_otp`,
  `input_tags`, `key_filter`, `knob`, `listbox`, `rating`, `select`, `select_button`,
  `tree_select` and `validation`.
- Layout: `accordion`, `splitter`, `stepper`, `tabs` and `toolbar`.
- Overlays: `dialog`, `drawer`, `confirm_dialog`, `confirm_popup` and `popover`.
- Navigation: `breadcrumb`, `command_menu`, `context_menu`, `dock`, `mega_menu`,
  `menu`, `menubar`, `sidebar`, `speed_dial`, `split_button` and `tiered_menu`.
- Data: `data_view`, `order_list`, `org_chart`, `paginator`, `pick_list`, `table`,
  `timeline`, `tree`, `tree_table`, `virtual_scroller` and `filter_service`.
- Media and utilities: `animate_on_scroll`, `block_ui`, `carousel`, `compare`,
  `file_upload`, `file_tree`, `focus_trap`, `gallery`, `inplace`, `meter_group`, `ripple`,
  `scroll_top`, `terminal` and `toast`.
- Advanced widgets: `charts`, `scheduler`, `task_board` and `text_editor`.

Give icon-only buttons an `aria-label`. Give inputs and selects a visible or
accessible label. Tooltips are supplementary descriptions, not accessible names.
Checkboxes stay native, including the `indeterminate` property and forced-colour
fallback. Mounted single selects use native styled pickers where supported, or a
themed listbox in Firefox, Zen and other browsers without customisable selects.
The original select still owns values, native validation and form submission.
Arrow keys, typeahead, Home/End, Enter, Escape and Tab work in the fallback.
Multiple/listbox selects and unmounted controls keep their native UI.

`field.option` accepts elements such as a badge. Supporting browsers display that
content in both the picker and selected value. Other browsers show plain text
labels. Supply a `label` attribute for rich options' native text fallback.
Keep option content non-interactive and avoid IDs because it is cloned
into the selected value.
`select.view_with` accepts an `fn(select.Option) -> Element(msg)` callback for the
same custom content, including tags. Search still uses the option's label, form
submission uses its value, and filtered-out selections stay selected.

Tooltips open after 100ms of hover, or immediately on keyboard focus. Moving
within the same control doesn't restart the hover delay. A short fade respects
reduced-motion preferences, and the hide grace period lets you move onto the hint.

### Loading and feedback

`spinner.view(label, value, attrs)` and `progress.view(label, value, attrs)` use
`Some(percent)` for known progress or `None` for an unknown duration. Percentages
are clamped to 0-100. Skeletons are hidden from assistive technology. Mark their
containing region busy and replace them when data arrives:

```gleam
import gleam/option.{None}
import lustre/attribute as a
import lustre/element/html as h
import meridian_ui/skeleton
import meridian_ui/spinner

pub fn loading() {
  h.section([a.aria_label("Projects"), a.aria_busy(True)], [
    spinner.view("Loading projects", None, []),
    skeleton.circle([]),
    skeleton.view([a.style("width", "60%")]),
  ])
}
```

Messages default to polite `status` announcements. Pass `a.role("alert")` only
when an urgent interruption is needed. `message.dismissible` and `chip.removable`
emit the supplied message through native buttons. Your update function owns
removal, so the DOM stays in sync with Lustre state.
When removing a focused control, restore focus to the next relevant control or
region after painting. The library cannot choose that application-specific target.

`avatar.label(name, initials, attrs)` keeps the full accessible name while showing
initials. `avatar.image(src, description, attrs)` uses a native image alternative.
Keep custom avatar content non-interactive, such as a decorative icon.
Use `--avatar-size`, ordinary styles and classes for sizing and shape. Group
avatars with `avatar.group(label, attrs, avatars)`. Dividers provide `view`,
`vertical` and `label` variants.

After `make check`, serve the package root with a static HTTP server and open
`test/feedback.html` for an interactive preview of these components. The fixture
shows caller-owned state updates and focus restoration after removal.

### Forms and controlled state

Follow the [native form and selection guide](forms.md) for values, validation,
labels, structured fields and submission. See [controlled interactions](interactions.md)
for tabs, overlays, menus, trees, file explorers, tables and caller-owned actions.

### Media, notifications and utilities

Carousels are manually advanced. Autoplay is not enabled by default. If an app
adds autoplay, pause it for hover, focus and reduced motion. Galleries add image
alternatives, thumbnails and modal previews. Compare controls retain a labelled
native range as their keyboard alternative.
`compare.view_with` adds horizontal/vertical comparison and an optional on-image
drag handle. It uses the same native range for pointer and keyboard input.

File uploads expose native selection, drop validation and repeated files. Size
limits are bytes per file. `file_upload.upload` sends multipart `files` fields,
reports progress and returns a cancel function. Status zero means a network error
or cancellation. Check HTTP status in the caller and validate uploads again on
the server. Client-side type and size checks are not a security boundary.

Toasts keep their queue in the caller. Timers pause for hover, focus and hidden
pages. A zero timeout is persistent. BlockUI uses native `inert`, not just a
painted overlay. Focus traps yield to native modal dialogs. Inplace keeps editor
nodes mounted and transfers focus between display and editing.

Ripple and scroll reveal respect reduced motion. Scroll-to-top also moves focus
to the destination. Terminal commands are plain text delivered to the application.
The library never evaluates them or starts a process.

### Optional engines

`input_mask`, `charts`, `scheduler` and `text_editor` each expose `mount(id)`.
Call it after that component renders and keep its idempotent cleanup function.
Removing the component disposes its engine. Mounting it again replaces the old
instance. These mounts are separate from the themed-root mount, so ordinary
dashboard controls do not import the large engines.

- IMask handles masked editing, paste and composition. Pattern tokens are `0`
  for digits, `a` for letters and `*` for either. Mask changes emit masked/raw
  strings and a completion flag.
- ECharts renders SVG chart families with typed data, selection events, responsive
  sizing and an adjacent data alternative with native selection buttons.
  `charts.validate` checks series/data
  compatibility. Candlestick ranges are open, close, low, high. Box plots are
  minimum, lower quartile, median, upper quartile, maximum.
  Selection indices match the engine. Hierarchies use preorder indices starting
  at `1`, after the implicit series root. Other series start at `0`.
- FullCalendar provides month/week/day/agenda views, time zones, recurrence and
  pointer edits. The caller commits proposed event changes. All-day ends are
  exclusive. Weekly recurrence uses Monday `0` through Sunday `6`. Event-list
  buttons expose the same selection action for application-owned native editors.
  Recurring duration is elapsed time, calculated in the configured zone. Use
  explicit ISO offsets when a local time repeats during a clock change.
- ProseMirror owns rich-text selection, composition, history, lists and tables.
  Store its canonical JSON document. `text_editor.parse` validates imported JSON.
  The toolbar's text colour picker preserves validated hex colours in JSON and
  rendered HTML. These authored colours aren't remapped when the theme changes.
  `text_editor.parse_markdown` imports CommonMark and
  `text_editor.to_markdown` exports it. Export returns an error rather than losing
  text colours, underline, strike-through or tables, which require JSON.
  Pasted HTML is reduced to the schema and unsafe URLs are rejected. `to_html`
  serialises that schema in the browser. This is not a general-purpose sanitiser
  for arbitrary HTML outside the editor.

`code_block.view` keeps the Gleam viewer defaults. Use
`code_block.view_language` with `Json`, `Toml` or `Html` for other source snippets.
All viewers preserve source selection, line numbers and full-source copy.
Gleam additionally supports function/type folding.

The pinned engine sources are build-time npm dependencies. Committed local bundles
and their notices allow Git consumers to build without npm engine resolution.
Run `npm run build:engines` after an intentional engine update. `make check`
rebuilds them in memory and compares the bytes and licence notices. Preserve the
notices when redistributing an application that bundles those engines.

## Code and icons

`code_block.view(label, source, attrs)` renders escaped, selectable Gleam source
with syntax colours, line numbers, a left-to-right code layout and keyboard
scrolling. Line numbers stay out of selected and copied text. It does not evaluate
HTML or source code. Compose it with `tabs.view` and ordinary buttons to build a
multi-file example, as the catalogue does.
Each viewer has a native expand/collapse control. With interactions mounted,
header buttons expand/collapse function and type bodies. Copy uses the full source.
Copy floats over the code's top-right corner, with a clipboard icon. It appears
on code-view hover or keyboard focus, and stays available on touch screens. It is
slightly transparent until hovered or focused. Folding controls sit in the header.
A successful copy shows Copied in the button for 3 seconds, using the primary
colour. Its status announcement is screen-reader-only. Clipboard failures keep
visible manual-copy instructions instead.
Gutter buttons fold individual bodies. Folding ignores braces in comments and
strings. Source text is retained when folded.

`icon.view(icon.Home, attrs)` renders one of Meridian's 200 SVG icons.
Icons inherit the surrounding colour and are decorative by default. Label their
button or link. `icon.all()`, `icon.name()` and `icon.category()` power the gallery.
`icon.view_with` offers Auto, Outline, Soft and Duotone treatments. Auto follows the
root's component style. The GitHub mark is official GitHub artwork, not Meridian's.
Brand marks retain their official shape and fill.
Infrastructure icons cover cloud, compute, storage, networking, containers and
operations, plus security and development tools. Use `icon.S3` for S3-compatible
object storage, `icon.LoadBalancer`, `icon.Kubernetes` or `icon.Cpu` in the same way.
These infrastructure glyphs are Meridian illustrations, not official service logos.
Icon data lives in `priv/icons/`, grouped by domain. Run `npm run build:icons` after
editing it. The generated flat `Icon` API and existing glyph order stay stable.

For anything else, `meridian_ui/icon_pack` adds about 6,900 Tabler line icons and
3,100 colour Fluent emoji by name: `icon_pack.view(icon_pack.Tabler, "rocket", [])`
or `icon_pack.labelled(icon_pack.Emoji, "cat", "Cat", [])`. Link
`icon-packs/tabler.css` or `icon-packs/emoji.css` from `priv/` beside the main
stylesheet. Each icon is its own SVG file, so a page only downloads the icons it
shows. Line icons follow the text colour. `npm run build:icon-packs` regenerates
them from the pinned Iconify packages, and `priv/icon-packs/NOTICES.md` keeps the
MIT notices.

## Additional native controls

`date_picker.view`, `date_picker.month`, `date_picker.time` and
`date_picker.date_time` share styled controls and native min/max, step, required
and form behaviour. `date_picker.range` and `date_picker.date_time_range` select
both endpoints in one calendar and highlight the span. Date/time ranges have a
time editor for each endpoint. Apply commits both values. Escape leaves them
unchanged. The independently named native start/end fields and cross-bounds
remain available for forms and keyboard editing. Time values are local times,
not time-zone conversions.
With browser interactions mounted, clicking a field or pressing Alt+ArrowDown
opens a themed calendar or time dialog. Escape closes it and returns focus.
The calendar heading drills up to month and decade-sized year grids. Choosing a
year or month navigates without committing a new day or range.
Native keyboard editing remains available, as do native pickers without the mount.
Time dialogs have hour, minute and second listboxes. Time inputs default to
`step="1"`, but keep an explicit caller step. Fractional values or steps expose a
millisecond field. Native validity still checks bounds and step before applying.
Now uses the selected zone and the input's step. Optional `zoned_time` and
`zoned_date_time` helpers keep the entered clock time when the zone changes.
They submit the clock value and `name-zone` separately. An empty zone uses the
browser's IANA zone. Apply commits zone edits. Cancel leaves the stored values alone.

`rating.range` accepts an optional float value, minimum, maximum and step, including
half-stars. None means unrated, even when zero is a valid score. Native radios keep
keyboard and form behaviour. Invalid or excessive ranges render an alert.

`table.remote` renders server rows unchanged and accepts the server's matching
total, loading state and error. Use `table.ServerColumn` for server sort keys.
Handle `table.Action` with `table.update`, then fetch when `table.request` changes.
The request contains query, sort, offset and limit. Selection alone does not fetch.
The caller owns transport, debouncing, cancellation, stale-response guards and
retries. Clamp or reset its page when server results shrink. The catalogue
demonstrates this with a delayed local mock, not a real API.

`paginator.with_sizes` adds page-size choices. Mounted page inputs suggest bounded
prefix matches as you type, without allocating an option for every possible page.
The caller resets or clamps its page state after changing sizes.

`scheduler.view_with` adds first weekday, weekend visibility, week numbers, current
time, slots, visible hours, event limits and read-only options. Events retain the
existing all-day, editability and recurrence settings. Calendar fetching belongs
to the caller.

`terminal.view_with` adds a custom inline prompt and read-only mode. Set
`--meridian-terminal-height` and `--meridian-terminal-wrap` through ordinary styles.
The terminal sends actions to your application. It never executes a shell.

`toast.view_with` supports inline and viewport placements, tones and optional
dismissal. Timed notices pause on hover or focus. The embedded catalogue projects
positioned notices into the browser page, rather than clipping them to its iframe.

`field.colour` keeps its native form input and opens a themed hex/HSV dialog when
mounted. Cancel leaves the value unchanged. Alpha and wide-gamut colours, and
browsers without native dialogs, keep the browser's colour picker.

Popups fit the visible viewport, including zoom and same-origin ancestor frames.
They open above or below their field when space allows, otherwise within the
usable area. Dialogs centre in that area. The catalogue temporarily resizes its
preview while an overlay is open and restores its content height on close.

`carousel.view` and `gallery.view` support horizontal pointer/touch dragging when
browser interactions are mounted, including full-size gallery previews. Buttons
remain available for keyboard users. Vertical touch scrolling is preserved.
Dragging at least half the slide area's width changes slides on release. Shorter
drags return to the current slide.

## Related guides

- [Installation](installation.md) and [Lustre setup](lustre.md)
- [Themes and appearance](theming.md)
- [Native forms and selection](forms.md)
- [Controlled interactions](interactions.md)
- [Panels, shells and lifecycle](layout.md)
- [Catalogue and development checks](development.md)
