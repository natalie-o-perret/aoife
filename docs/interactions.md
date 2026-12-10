# Controlled interactions

Mount a themed Lustre root with `meridian_ui.mount` for keyboard, pointer, overlays
and utilities. Keep state caller-owned, use unique IDs, and apply actions to the
latest model. Native framework adapters manage their own lifecycle.

- Tabs support automatic/manual activation, orientations, disabled skipping and
  inherited RTL. Inactive panels retain DOM. Linear steppers require completed
  previous steps.
- Splitters emit bounded percentages and support dragging, arrows, Shift+arrow,
  Home and End. Collapsed panes are inert.
- Native dialogs open without scrolling the page. Drawers support physical
  Left/Right, logical Start/End and Top/Bottom, with reduced-motion-aware movement.
- Popovers use the native top layer, Escape and outside dismissal. Closing restores
  focus unless the user moved elsewhere. Dynamic dialogs are ordinary `dialog.view`
  calls with caller-owned title/content.
- Menus use roving focus, Home/End, typeahead and nested disclosure. Mega-menu
  navigation uses native details and links. `url.parse` rejects executable schemes.
- Tables use typed comparators, stable row keys and caller-rendered cells.
  `table.view` filters, sorts and pages local rows. `table.page` accepts server rows
  and their matching total. Editors remain caller-owned.
- Order lists, pick lists and task boards provide native movement controls as well
  as dragging. Keep IDs unique. Invalid task-board moves return errors.
- Paginators expose labelled arrows and bounded numeric page entry. State is zero-based.
- Virtual scrolling requires one explicit uniform row height. Variable-height rows
  need a different measured layout.

Give a dialog opener `a.data("meridian-opener", dialog_id)` for reliable focus
return, including browsers that do not focus pointer-clicked buttons.
Desktop dialog headers can be dragged. Positions clamp and reset on close.

Context menus omit disabled actions, empty submenus and redundant separators.
If no action remains, no custom menu opens, including from Shift+F10.

## Trees and file explorers

Tree, TreeSelect and FileTree share caller-owned expansion and selection.
Branch labels toggle on double-click by default without selecting browser text.
Reduced motion disables the short disclosure animation.

Pass `tree.interaction(show_toggles, tree.SingleClick | tree.DoubleClick)` to hide
disclosure controls or choose activation. Arrow-key disclosure remains available.
`tree.appearance(lines, boxed_toggles, animated)` independently controls dashed
guides, boxed +/- controls and animation for trees and tree tables.

`tree.view_with` accepts decorative node content. Retain the visible label for
typeahead and accessible naming. Tree tables retain native table navigation and
explicit disclosure buttons.

`file_tree.view(label, mode, model, on_action, attrs, entries)` adds file/folder
icons. Supply `File` and `Folder` entries with globally unique IDs. Empty folders
keep their icon. Apply `tree.Action` through `tree.update` in the caller.
FileTree does not access a filesystem, open files or mutate them.

`file_tree.view_with_icons(..., entries, fn(entry, expanded) { ... })` customises
icons by original entry and folder state. Return non-interactive decoration.
`file_tree.default_icon` retains the standard open/closed folder treatment.

For compact desktop trees, set `--tree-row-height`, `--tree-toggle-size`,
`--tree-label-padding-block` and `--tree-label-padding-inline`. Retain larger touch
targets. Glyphs use quoted `--tree-expand-symbol` / `--tree-collapse-symbol` values.
Use `--tree-toggle-box-size`, `--tree-toggle-font-size`, `--tree-toggle-colour`,
`--tree-toggle-border-width`, `--tree-toggle-radius` and `--tree-box-colour` for
the remaining decoration. Keyboard semantics do not change.

See [layout lifecycle](layout.md) for root disposal, effects and focus management,
and [remote tables](lustre-components.md#additional-native-controls) for fetching rules.
