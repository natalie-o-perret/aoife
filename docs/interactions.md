# Controlled interactions

Mount a themed Lustre root with `aoife.mount` for keyboard, pointer, overlays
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

Give a dialog opener `a.data("aoife-opener", dialog_id)` for reliable focus
return, including browsers that do not focus pointer-clicked buttons.
Desktop dialog headers can be dragged. Positions clamp and reset on close.

Context menus omit disabled actions, empty submenus and redundant separators.
If no action remains, no custom menu opens, including from Shift+F10.

## Column dragging

Table and TreeTable share header drag-and-drop, including touch and pen input.
Dragging shows the drop position and scrolls horizontally near the table's edges.
Escape cancels. Alt+Shift+Left/Right moves the focused header logically, including
RTL, without adding move buttons. A normal heading click still sorts.
TreeTable uses Table's sort-button styling and next-action tooltips. Compact
tree-row styling does not change the header's padding, hover or focus treatment.

TreeTable enables this through `tree_table_interactive.view`. For Table, pass
`column_order.attributes(on_move)` to `table.view`, `table.page`, `table.remote`
or `table.read_only`. The callback receives the column ID and destination index.
Keep IDs unique and store their order in caller state. Apply the action with
`column_order.move(ids, id, position, fn(id) { id })`, then render using
`column_order.arrange(columns, ids, fn(column) { column.id })`.

Reordering stays within one table. It preserves keyed editors and row selection,
and does not change sorting, pagination or a remote request.
The entire dragged column uses the same 50% opacity as draggable list items.
An inert header preview follows the pointer, using the list previews' dashed
accent border and tinted background. Only the header is cloned, not its rows.
The grabbing cursor appears only after horizontal dragging starts.

## Frozen columns and page selection

Pass `frozen_columns.attributes(start_ids, end_ids)` to a table's attributes and
apply `frozen_columns.arrange(columns, start_ids, end_ids, key)` after normal
ordering. For TreeTable, arrange the complete IDs, including `name`, and store
them in its model's `columns`. Start wins for IDs listed on both sides. Unknown
IDs are ignored. IDs stay caller-owned and no column is duplicated.

Frozen cells use logical sticky offsets, so start/end follow RTL. Width changes
update offsets. The selection column stays with a frozen start group. Reordering
is limited to the same frozen group, so dragging cannot silently unfreeze a
column. Keep enough unfrozen space visible on narrow screens.

Table's header checkbox selects or clears the current rendered page through
`SelectAll(ids)`. Partial page selection shows a mixed checkbox. Selections on
other pages remain unchanged. An empty page disables the checkbox. Server-wide
selection still belongs to the caller, since unloaded row IDs are unknown.

Empty Table and TreeTable views display a native "No data" status. Pass
`table.empty_message("No matching projects")` in their attributes to customise it
with the browser enhancer. Text is never interpreted as HTML. Without JavaScript,
the fallback remains "No data". Loading and error states do not show empty messages.

## Trees and file explorers

Tree, TreeSelect and FileTree share caller-owned expansion and selection.
Disclosure changes layout immediately. Expanding only fades the branch briefly,
without measuring or animating its height. Collapse is immediate.
Closed branches do not render their descendants. Expansion and selection stay in
caller state, so reopening restores them without keeping hidden rows mounted.
Branch labels toggle on double-click by default without selecting browser text.
Reduced motion disables the short disclosure animation.

Pass `tree.interaction(show_toggles, tree.SingleClick | tree.DoubleClick)` to hide
disclosure controls or choose activation. Arrow-key disclosure remains available.
`tree.appearance(lines, boxed_toggles, animated)` independently controls dashed
guides, boxed +/- controls and animation for trees and tree tables.

`tree.view_with` accepts decorative node content. Retain the visible label for
typeahead and accessible naming. Tree tables retain native table navigation and
explicit disclosure buttons.
Leaves keep their hierarchy depth but reserve no empty toggle slot. Their dashed
connector stops at the icon or label rather than leaving a blank toggle-sized gap.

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
Pass `tree.glyphs(collapsed, expanded)` for custom characters. It safely quotes
the CSS strings and works with Tree, TreeSelect, FileTree and TreeTable. In the
catalogue, choose `custom` under Toggle glyphs and edit the two glyph fields.
Use `--tree-toggle-box-size`, `--tree-toggle-font-size`, `--tree-toggle-colour`,
`--tree-toggle-border-width`, `--tree-toggle-radius` and `--tree-box-colour` for
the remaining decoration. Keyboard semantics do not change.

See [layout lifecycle](layout.md) for root disposal, effects and focus management,
and [remote tables](lustre-components.md#additional-native-controls) for fetching rules.
