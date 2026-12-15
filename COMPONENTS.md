# Component catalogue

Aoife provides styled Gleam and Lustre components built on native browser
semantics. Load `priv/aoife.css` once inside a `.aoife` root. The same
defaults apply in an application and in the [live catalogue](https://natalie-o-perret.github.io/aoife/).

- **Base**: a Aoife component with the behaviour described below.
- **Platform**: an existing HTML or Lustre feature, demonstrated without a wrapper.

The catalogue contains **106 entries**: **97 core entries**, **four advanced widgets**,
FilterService, FormValidation, CodeBlock, CodeEditor and Icons. The examples are compiled against the library.
Applications own business data, persistence, authorisation, formatting policies and
server-side validation. Optional engines are bundled locally, not loaded from a CDN.

React, Reagent, Vue and Angular currently cover Root, Button, Input, Textarea,
Select, Card, Badge, Message, Dialog, Tabs and CodeEditor. Their selects stay native.
See [framework setup](docs/frameworks.md) for packages and working examples.
Shared-tree `View` boundaries expose all canonical builders. Every catalogue entry
runs in all six technologies, with generated source and API references.

## Core

### Layout (1)

| Component                               | Status | Aoife coverage                                                                                                                         |
| --------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| [AppLayout](src/aoife/app_layout.gleam) | Base   | `aoife/app_layout`, full-width app bar, animated clipped drawer, desktop push and mobile overlay, RTL, focus return and reduced motion |

### Form (30)

| Component                                             | Status   | Aoife coverage                                                                                                                            |
| ----------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| [AutoComplete](src/aoife/autocomplete.gleam)          | Base     | `aoife/autocomplete`, suggestions on typing or arrow keys, input-safe popups, caller-updated async results and native datalist fallback   |
| [CascadeSelect](src/aoife/cascade_select.gleam)       | Base     | `aoife/cascade_select`, validated hierarchies, independent level actions and enabled-leaf form values                                     |
| [Checkbox](src/aoife/checkbox.gleam)                  | Base     | `aoife/checkbox`, native checked, indeterminate and disabled state                                                                        |
| [DatePicker](src/aoife/date_picker.gleam)             | Base     | `aoife/date_picker`, themed calendars for dates, months and single-calendar ranges, with native values and validation                     |
| [DateTimePicker](src/aoife/date_picker.gleam)         | Base     | `aoife/date_picker`, single values and ranges, time-unit selectors, Now and optional staged IANA zones that preserve clock time           |
| [FloatLabel](src/aoife/field.gleam)                   | Base     | `aoife/field`, floating native labels with explicit control IDs or implicit label/control composition                                     |
| [IconField](src/aoife/field.gleam)                    | Base     | `aoife/field`, leading and trailing decorative icons                                                                                      |
| [IftaLabel](src/aoife/field.gleam)                    | Base     | `aoife/field`, permanent inset labels                                                                                                     |
| [InputColor](src/aoife/field.gleam)                   | Base     | `aoife/field`, themed hex/HSV popup, native form values and native alpha/wide-gamut fallback                                              |
| [InputGroup](src/aoife/field.gleam)                   | Base     | `aoife/field`, joined inputs, addons and native action buttons                                                                            |
| [InputMask](src/aoife/input_mask.gleam)               | Base     | `aoife/input_mask`, optional IMask editing engine, masked/raw values, paste and composition                                               |
| [InputNumber](src/aoife/field.gleam)                  | Base     | `aoife/field`, native numeric strings, bounds, steps and validity. Applications own currency formatting                                   |
| [InputOtp](src/aoife/input_otp.gleam)                 | Base     | `aoife/input_otp`, string entry, leading zeroes, exact constraints, paste and autofill                                                    |
| [InputPassword](src/aoife/password.gleam)             | Base     | `aoife/password`, controlled reveal, retained input, constraints and disabled state. Applications own strength policies                   |
| [InputTags](src/aoife/input_tags.gleam)               | Base     | `aoife/input_tags`, deduplicated tokens, draft submission, keyboard removal and latest-model actions                                      |
| [InputText](src/aoife/field.gleam)                    | Base     | `aoife/field`, native labelled input attributes                                                                                           |
| [KeyFilter](src/aoife/key_filter.gleam)               | Base     | `aoife/key_filter`, Unicode-aware native validation without deleting paste or composition                                                 |
| [Knob](src/aoife/knob.gleam)                          | Base     | `aoife/knob`, pointer dial, native range keyboard/form behaviour and forced-colour fallback                                               |
| [Label](examples/catalogue/src/catalogue/forms.gleam) | Platform | Native Lustre HTML labels and for attributes                                                                                              |
| [Listbox](src/aoife/listbox.gleam)                    | Base     | `aoife/listbox`, native single/multiple selection, disabled options, constraints and repeated form values                                 |
| [RadioButton](src/aoife/radio.gleam)                  | Base     | `aoife/radio`, labelled native groups, values and keyboard behaviour                                                                      |
| [Rating](src/aoife/rating.gleam)                      | Base     | `aoife/rating`, native integer/fractional radios, min/max/step, valid zero, RTL keyboard navigation, optional clear and read-only display |
| [Select](src/aoife/select.gleam)                      | Base     | `aoife/select`, searchable native picker, keyed options, retained filtered selection and custom item-render callback                      |
| [SelectButton](src/aoife/select_button.gleam)         | Base     | `aoife/select_button`, native radio/checkbox groups, required selection and latest-model actions                                          |
| [Slider](src/aoife/slider.gleam)                      | Base     | `aoife/slider`, scalar ranges and separately named dual native thumbs that cannot cross                                                   |
| [Textarea](src/aoife/field.gleam)                     | Base     | `aoife/field`, multiline input, native CSS autosizing and manual-resize fallback                                                          |
| [TimePicker](src/aoife/date_picker.gleam)             | Base     | `aoife/date_picker`, themed time dialogs, Now, optional IANA zone, native editing, min/max, step and form values                          |
| [ToggleButton](src/aoife/toggle_button.gleam)         | Base     | `aoife/toggle_button`, controlled native button with pressed state                                                                        |
| [ToggleSwitch](src/aoife/toggle_switch.gleam)         | Base     | `aoife/toggle_switch`, labelled native checkbox, keyboard and form values                                                                 |
| [TreeSelect](src/aoife/tree_select.gleam)             | Base     | `aoife/tree_select`, inline hierarchical single/multiple selection, summary and hidden form values                                        |

### Button (3)

| Component                                   | Status | Aoife coverage                                                             |
| ------------------------------------------- | ------ | -------------------------------------------------------------------------- |
| [Button](src/aoife/button.gleam)            | Base   | `aoife/button`, native, primary, text and labelled icon controls           |
| [SpeedDial](src/aoife/speed_dial.gleam)     | Base   | `aoife/speed_dial`, top-layer action menu with caller-owned submenu state  |
| [SplitButton](src/aoife/split_button.gleam) | Base   | `aoife/split_button`, independent primary action and keyboard command menu |

### Data (10)

| Component                                           | Status | Aoife coverage                                                                                                                     |
| --------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| [DataView](src/aoife/data_view.gleam)               | Base   | `aoife/data_view`, typed list/grid rendering, empty state and pagination                                                           |
| [OrderList](src/aoife/order_list.gleam)             | Base   | `aoife/order_list`, stable item keys, native move buttons and drag/drop                                                            |
| [OrgChart](src/aoife/org_chart.gleam)               | Base   | `aoife/org_chart`, nested reporting hierarchy, caller-rendered nodes and native scrolling                                          |
| [Paginator](src/aoife/paginator.gleam)              | Base   | `aoife/paginator`, controlled zero-based pages, arrow navigation, bounded page autocomplete and page-size choices                  |
| [PickList](src/aoife/pick_list.gleam)               | Base   | `aoife/pick_list`, individual/all transfers, reordering, disabled items and drag/drop                                              |
| [Table](src/aoife/table.gleam)                      | Base   | `aoife/table`, three-state sorting, filtering, selection, keyed editors and caller-owned remote requests with loading/error states |
| [Timeline](src/aoife/timeline.gleam)                | Base   | `aoife/timeline`, both orientations, start/end/alternate alignment and custom marker, opposite and content renderers               |
| [Tree](src/aoife/tree.gleam)                        | Base   | `aoife/tree`, validated hierarchy, expansion, selection, keyboard navigation and custom node-render callback                       |
| [TreeTable](src/aoife/tree_table_interactive.gleam) | Base   | `aoife/tree_table_interactive`, hierarchical checkbox selection, sibling sorting, column reordering and native disclosure buttons  |
| [VirtualScroller](src/aoife/virtual_scroller.gleam) | Base   | `aoife/virtual_scroller`, fixed-height windowing, overscan, measured viewport and native scrolling                                 |

### Panel (10)

| Component                                 | Status | Aoife coverage                                                                                             |
| ----------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------- |
| [Accordion](src/aoife/accordion.gleam)    | Base   | `aoife/accordion`, controlled single/multiple panels, disabled items and keyboard navigation               |
| [Card](src/aoife/card.gleam)              | Base   | `aoife/card`, semantic content containers                                                                  |
| [Divider](src/aoife/divider.gleam)        | Base   | `aoife/divider`, horizontal, vertical and labelled separators                                              |
| [Fieldset](src/aoife/fieldset.gleam)      | Base   | `aoife/fieldset`, native legend/disabled semantics and controlled disclosure                               |
| [Panel](src/aoife/panel.gleam)            | Base   | `aoife/panel`, headings, independent actions and controlled disclosure                                     |
| [ScrollArea](src/aoife/scroll_area.gleam) | Base   | `aoife/scroll_area`, labelled two-axis scrolling with keyboard access. Scrollbar visibility follows the OS |
| [Splitter](src/aoife/splitter.gleam)      | Base   | `aoife/splitter`, pointer/keyboard resizing, clamped bounds, RTL and inert collapsed panes                 |
| [Stepper](src/aoife/stepper.gleam)        | Base   | `aoife/stepper`, controlled steps, completion state and linear prerequisites                               |
| [Tabs](src/aoife/tabs.gleam)              | Base   | `aoife/tabs`, automatic/manual activation, both orientations, roving focus and retained panels             |
| [Toolbar](src/aoife/toolbar.gleam)        | Base   | `aoife/toolbar`, labelled groups, disabled-item skipping and orientation-aware keyboard navigation         |

### Overlay (7)

| Component                                       | Status | Aoife coverage                                                                                       |
| ----------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------- |
| [ConfirmDialog](src/aoife/confirm_dialog.gleam) | Base   | `aoife/confirm_dialog`, alert dialog, cancel-first focus, controlled approval and focus return       |
| [ConfirmPopup](src/aoife/confirm_popup.gleam)   | Base   | `aoife/confirm_popup`, anchored confirmation with native dismissal and keyboard actions              |
| [Dialog](src/aoife/dialog.gleam)                | Base   | `aoife/dialog`, native modal/non-modal lifecycle, nested dialogs, retained content and focus return  |
| [Drawer](src/aoife/drawer.gleam)                | Base   | `aoife/drawer`, sliding modal drawers on physical left/right, logical start/end and top/bottom sides |
| [DynamicDialog](src/aoife/dialog.gleam)         | Base   | `aoife/dialog`, application-controlled titles and content through the ordinary dialog API            |
| [Popover](src/aoife/popover.gleam)              | Base   | `aoife/popover`, native top layer, viewport-aware anchoring, Escape and outside dismissal            |
| [Tooltip](src/aoife/tooltip.gleam)              | Base   | `aoife/tooltip`, scoped hover/focus hints and cleanup                                                |

### Menu (9)

| Component                                   | Status | Aoife coverage                                                                                     |
| ------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------- |
| [Breadcrumb](src/aoife/breadcrumb.gleam)    | Base   | `aoife/breadcrumb`, validated links, hierarchy and current-page semantics                          |
| [CommandMenu](src/aoife/command_menu.gleam) | Base   | `aoife/command_menu`, modal command search, disabled commands and keyboard activation              |
| [ContextMenu](src/aoife/context_menu.gleam) | Base   | `aoife/context_menu`, pointer, ContextMenu and Shift+F10 opening with viewport positioning         |
| [Dock](src/aoife/dock.gleam)                | Base   | `aoife/dock`, labelled icon/link navigation and current-page state without required animation      |
| [MegaMenu](src/aoife/mega_menu.gleam)       | Base   | `aoife/mega_menu`, responsive column groups, native details and ordinary navigation links          |
| [Menu](src/aoife/menu.gleam)                | Base   | `aoife/menu`, inline/popup menus, nested state, typeahead and roving focus                         |
| [Menubar](src/aoife/menubar.gleam)          | Base   | `aoife/menubar`, horizontal RTL-aware keyboard navigation and nested menus                         |
| [Sidebar](src/aoife/sidebar.gleam)          | Base   | `aoife/sidebar`, collapsible aside with caller-owned navigation content                            |
| [TieredMenu](src/aoife/tiered_menu.gleam)   | Base   | `aoife/tiered_menu`, nested overlay menus, keyboard focus return and viewport-aware side placement |

### Messages (2)

| Component                          | Status | Aoife coverage                                                                                                                 |
| ---------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------ |
| [Message](src/aoife/message.gleam) | Base   | `aoife/message`, tones, live-region semantics and controlled dismissal                                                         |
| [Toast](src/aoife/toast.gleam)     | Base   | `aoife/toast`, inline/viewport placements, caller-owned queues, tones, timed notices, hover/focus pause and optional dismissal |

### Media (3)

| Component                            | Status | Aoife coverage                                                                                                           |
| ------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------ |
| [Carousel](src/aoife/carousel.gleam) | Base   | `aoife/carousel`, drag/swipe and button navigation, wrapping, announcements and retained hidden slides                   |
| [Gallery](src/aoife/gallery.gleam)   | Base   | `aoife/gallery`, image alternatives, thumbnails, drag/swipe navigation and modal previews                                |
| [Compare](src/aoife/compare.gleam)   | Base   | `aoife/compare`, horizontal/vertical images, optional on-image drag handle, descriptive text and a native keyboard range |

### File (2)

| Component                                 | Status | Aoife coverage                                                                                                                                          |
| ----------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [FileUpload](src/aoife/file_upload.gleam) | Base   | `aoife/file_upload`, selection/drop validation, normalised FileList, multipart transport, progress and cancellation                                     |
| [FileTree](src/aoife/file_tree.gleam)     | Base   | `aoife/file_tree`, typed files and folders, custom icon rendering, controlled expansion/selection, disabled entries and shared tree keyboard navigation |

### Misc (20)

| Component                                                      | Status   | Aoife coverage                                                                                                              |
| -------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------- |
| [AnimateOnScroll](src/aoife/animate_on_scroll.gleam)           | Base     | `aoife/animate_on_scroll`, visibility-triggered reveal and reduced-motion fallback                                          |
| [AutoFocus](examples/catalogue/src/catalogue/utilities.gleam)  | Platform | Native autofocus and application-owned Lustre effects                                                                       |
| [Avatar](src/aoife/avatar.gleam)                               | Base     | `aoife/avatar`, accessible labels, images, custom content and groups                                                        |
| [Badge](src/aoife/badge.gleam)                                 | Base     | `aoife/badge`, exact accessible counts, capped visual counters and labelled notification dots                               |
| [Bind](examples/catalogue/src/catalogue/utilities.gleam)       | Platform | Ordinary Lustre attributes and event handlers                                                                               |
| [BlockUI](src/aoife/block_ui.gleam)                            | Base     | `aoife/block_ui`, busy status, native inert content, focus transfer and restoration                                         |
| [Chip](src/aoife/chip.gleam)                                   | Base     | `aoife/chip`, custom content and controlled keyboard removal                                                                |
| [ClassNames](examples/catalogue/src/catalogue/utilities.gleam) | Platform | Lustre merges class attributes                                                                                              |
| [Fluid](src/aoife/field.gleam)                                 | Base     | `aoife/field`, scoped full-width field layout                                                                               |
| [FocusTrap](src/aoife/focus_trap.gleam)                        | Base     | `aoife/focus_trap`, nested traps, Tab wrapping, modal precedence and disposal                                               |
| [Inplace](src/aoife/inplace.gleam)                             | Base     | `aoife/inplace`, retained editor nodes, display/edit focus transfer and Escape cancellation                                 |
| [MeterGroup](src/aoife/meter_group.gleam)                      | Base     | `aoife/meter_group`, bounded visual measurements and exact labels/totals                                                    |
| [ProgressBar](src/aoife/progress.gleam)                        | Base     | `aoife/progress`, clamped percentages and unknown-duration state                                                            |
| [ProgressSpinner](src/aoife/spinner.gleam)                     | Base     | `aoife/spinner`, determinate and indeterminate accessible rings                                                             |
| [Ripple](src/aoife/ripple.gleam)                               | Base     | `aoife/ripple`, button/link/choice feedback, native keys, motion/forced-colour suppression and cleanup                      |
| [ScrollTop](src/aoife/scroll_top.gleam)                        | Base     | `aoife/scroll_top`, page/container scrolling, reduced-motion behaviour and destination focus                                |
| [Skeleton](src/aoife/skeleton.gleam)                           | Base     | `aoife/skeleton`, decorative shapes and reduced-motion loading state                                                        |
| [StyleClass](examples/catalogue/src/catalogue/utilities.gleam) | Platform | Class attributes and controlled Lustre state without DOM mutation                                                           |
| [Tag](src/aoife/badge.gleam)                                   | Base     | `aoife/badge`, semantic status tones with custom content                                                                    |
| [Terminal](src/aoife/terminal.gleam)                           | Base     | `aoife/terminal`, inline prompt, plain-text commands, history, output sizing/wrapping, read-only mode and native submission |

## Advanced

| Component                                  | Status | Aoife coverage                                                                                                                                                                                      |
| ------------------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Charts](src/aoife/charts.gleam)           | Base   | `aoife/charts`, 14 typed SVG chart families, responsive sizing, pointer/native-button selection and data tables. Optional ECharts engine                                                            |
| [Scheduler](src/aoife/scheduler.gleam)     | Base   | `aoife/scheduler`, calendar views, zones, recurrence, slots, visible hours, week numbers, event limits, read-only mode and native editing. Optional FullCalendar engine                             |
| [Task Board](src/aoife/task_board.gleam)   | Base   | `aoife/task_board`, typed columns/cards, title/description editing, transfers, removal, drag/drop and native move controls                                                                          |
| [Text Editor](src/aoife/text_editor.gleam) | Base   | `aoife/text_editor`, validated JSON documents, Markdown import/export, text colours, lists/tables, selection, history, filtered paste, HTML output and read-only state. Optional ProseMirror engine |

## Utilities

| Component                                       | Status | Aoife coverage                                                                                                     |
| ----------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------ |
| [FilterService](src/aoife/filter_service.gleam) | Base   | `aoife/filter_service`, Unicode-normalised text matching, numeric comparisons and combined predicates              |
| [FormValidation](src/aoife/validation.gleam)    | Base   | `aoife/validation`, native constraint errors, caller-owned cross-field rules and linked accessible inline feedback |

## Additional controls

### Code (2)

| Component                                 | Status | Aoife coverage                                                                                                                            |
| ----------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| [CodeBlock](src/aoife/code_block.gleam)   | Base   | `aoife/code_block`, escaped Gleam/JSON/TOML/HTML source, syntax colours, line numbers, Gleam function/type folding and full-source copy   |
| [CodeEditor](src/aoife/code_editor.gleam) | Base   | `aoife/code_editor`, lazy local Monaco, controlled text, language, read-only mode, line numbers, wrapping, minimap and framework bindings |

### Visual (1)

| Component                     | Status | Aoife coverage                                                                                                                                           |
| ----------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Icons](src/aoife/icon.gleam) | Base   | `aoife/icon`, 200 SVG icons including S3/cloud infrastructure and the official GitHub mark, searchable categories, synced styles and per-icon treatments |

## Verification and limits

`make check` runs formatting, compilation, state/markup/lifecycle tests and
reproducible bundle/licence checks. `make browser-check` exercises the library and
every catalogue route in Chromium, Firefox and WebKit, with WCAG checks.

The fixtures cover native constraints and FormData, rapid selection actions,
retained editors, overlays and focus return, menu/tree keyboard behaviour,
virtualisation, uploads against a local fake endpoint, chart families, calendar
views and pointer edits, task transfers, clipboard paste and engine remounts.
Every catalogue entry has editable controls, distinct presets and an API reference.
Build checks validate property schemas and compiler-derived API types. Browser
checks exercise the presets and verify that control edits update the examples.

Date/time inputs keep their native ISO values, editing and form constraints.
Mount browser interactions for themed calendar, time and colour dialogs. Time
selectors include seconds and expose milliseconds for fractional values or steps.
Without the mount, native pickers remain available. Alpha and wide-gamut colours
use the native colour popup. Virtual rows have an explicit fixed height. Carousels
are manual by default and require a half-width drag to change slides. Rich-text
HTML export runs in the browser. These limits are part of the components'
documented behaviour, not hidden catalogue-only substitutions.
Rich select templates render where customisable native selects are supported.
Mounted single selects use themed text-label menus in other engines, retaining
native values, constraints and keyboard navigation. Multiple/listbox selects stay
native. FileTree renders caller-owned entries without filesystem access or file
mutations.
Tree, TreeSelect, FileTree and TreeTable share `tree.appearance` for independent
dashed lines, boxed +/- toggles and expand/collapse animation. Reduced motion
disables animation regardless of that setting.
TreeTable's `view_with` accepts caller-rendered, non-interactive node labels,
including decorative icons. The catalogue shows five nested levels and file-type,
uniform or hidden icons. The original `view` keeps plain text labels.
`tree_table_interactive` adds caller-owned expansion, enabled-leaf selection,
sorting and column order. Parent and select-all checkboxes include collapsed
descendants and report mixed states. Disabled branches are excluded. Sorting
stays within each sibling group. Drag headers to reorder columns with mouse,
pen or touch. Alt+Shift+Left/Right is the keyboard alternative, with no extra
buttons. The built-in Name column reserves the ID `name`.
Table supports the same interaction through `column_order.attributes(on_move)`.
Both tables accept `frozen_columns.attributes(start_ids, end_ids)` with matching
`frozen_columns.arrange` ordering. Frozen columns follow RTL and retain selection
checkboxes beside the start group. Table's header checkbox selects its current
page, preserves selections on other pages and shows partial selection.
Empty tables expose a status message, customised through `table.empty_message`.
The caller stores the column order and applies `column_order.move` or
`column_order.arrange`. Reordering preserves native editor values and does not
change the sort or remote request.
`file_icon.view` chooses language logos by extension, including F#, Kotlin,
Clojure, Java, Gleam and common web languages. Unknown types keep a file icon.
Tree, TreeSelect and FileTree also accept `tree.interaction` to hide disclosure
controls and choose single- or double-click branch activation. Keyboard disclosure
does not depend on visible controls. ContextMenu omits unavailable actions and
does not open when no actions remain.
