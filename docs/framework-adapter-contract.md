# Framework adapter contract

One repository and one canonical stylesheet: `priv/aoife.css`.
The existing Gleam package and public API remain intact at the repository root.
`packages/core` bundles the existing vanilla JS and copies the stylesheet/fonts.
Framework adapters never run the legacy whole-root DOM enhancer over owned children.

## Shared public components

React, Vue and Reagent export Root, Button, Input, Textarea, Select, Card,
Badge, Message, Dialog and Tabs. Native attributes, refs, events, disabled state,
form values and validation must survive the wrapper.
Angular exposes equivalent standalone attribute directives for native controls
and standalone Dialog/Tabs integrations. Native forms must not require a fake CVA.
Additional components are welcome only when needed by these working examples.

Root supports theme light/dark/system and appearance rounded/square/playful/fantasy.
It renders `.aoife[data-theme=light|dark][data-style=appearance]`.
System theme uses core observeTheme and disposes its subscription.
Root mounts the scoped scrollbar controller and disposes it on unmount.
It preserves owned content nodes and keeps native editable surfaces untouched.

Button uses `.button`, with variants default/primary/text/icon adding the existing
primary-button/text-button/icon-button class. Type defaults to button, never submit.
Input uses `.input`. Textarea also uses `.aoife-textarea`.
Select keeps its native element, options, form values and validation.
Where customisable native pickers are unavailable, mount only its shared themed
popup. Dispose it on unmount and synchronise controlled updates after rendering.
Never run the whole-root enhancer over framework-owned children.
Card is a section with `.panel.aoife-card`.
Badge uses `.badge.badge-{success|warning|danger|accent}`.
Message uses `.aoife-message.aoife-message-{info|success|warning|danger}`,
with role=status by default and caller override preserved.

## Controlled interactions

Dialog accepts id, title, open and a close-intent callback.
It keeps a native dialog mounted, uses core syncDialog on the element,
and renders the existing aoife-dialog/header/content classes.
It labels itself using `{id}-title`. A Close button and Escape request false.
The adapter never silently changes caller state. Native focus return is preserved.
Close an open dialog on unmount and remove subscriptions.

Tabs accepts id, label, value, items and a value-change callback.
Items have unique string value, label, optional disabled and panel content.
Use the existing aoife-tabs/tab-list/tab/tab-panels/tab-panel classes.
Use core selectedTab/nextTab/tabId/panelId/focusTab, not separate keyboard logic.
Support Home/End, arrows, disabled skipping and RTL. Value changes are caller-owned.
Tabs are automatic activation. Panels stay mounted with the hidden attribute.
React callbacks use onValueChange/onOpenChange. Vue uses update:value/update:open.
Angular uses valueChange/openChange. Reagent exposes idiomatic kebab-case props.

## Examples and acceptance

Each adapter owns a browser example in examples/adapters/{framework}/.
The example exposes the same accessible interactions for one shared browser suite:

- Root starts light, button named Toggle theme switches light/dark
- Labelled Name input, Choice native select and Notes textarea
- Button named Increment updates a labelled Count output from 0
- Message and Badge use the real shared styles
- Tabs labelled Example tabs with First/Disabled/Second tabs and matching panels
- Button Open dialog opens a dialog labelled Example dialog, containing Confirm
- Close Example dialog and Escape close it and restore opener focus
- A checkbox named Show widgets removes/recreates interactive widgets for cleanup checks

No framework-specific palette. No duplicate stylesheet. Native attrs remain native.
Source and test files stay below 100 physical lines, split by component responsibility.

New adapter interactions have no baseline. The initial benchmark budget is p95
100ms for click/key to painted update with reduced motion, measured in the page.
Record cold/warm samples, browser, viewport and motion. Do not claim a speed-up.
