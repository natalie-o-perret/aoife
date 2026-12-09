# Use Meridian in your framework

Meridian has one canonical stylesheet, local font assets and shared JavaScript.
The root Gleam package remains the Lustre integration. The npm packages and the
Reagent source live alongside it in this repository.

## Build local npm packages

Use the Node version from `.nvmrc` and Gleam 1.19.2 or newer. From the repository root:

```sh
npm ci --ignore-scripts
npm run build:adapters
mkdir -p test-results/packages
npm pack --workspaces --pack-destination test-results/packages
```

Install the core tarball and your framework's adapter tarball in the consuming app.
For example, substitute the actual checkout path below:

```sh
npm install /path/to/meridian/test-results/packages/meridian-ui-core-0.1.0.tgz /path/to/meridian/test-results/packages/meridian-ui-react-0.1.0.tgz
```

Install the matching framework in the app as usual. These are local packages, not
registry releases. Packing avoids duplicate framework instances from linked
development directories.

Import the CSS once through your bundler:

```js
import "@meridian-ui/core/styles.css";
```

The stylesheet references the font shipped beside it. Keep those relative paths
intact when copying assets instead of using a bundler. No remote font is needed.

## Pick an integration

- [React](../adapters/react/README.md): typed components, native refs and events,
  controlled `value` / `onValueChange` and `open` / `onOpenChange`.
- [Reagent](../adapters/reagent/README.md): local ClojureScript dependency,
  kebab-case props and Hiccup children. Install the React and core npm packages too.
- [Vue](../adapters/vue/README.md): components with native attributes and events,
  `v-model:value` for tabs and `v-model:open` for dialogs.
- [Angular](../adapters/angular/README.md): standalone directives on native controls
  and standalone dialog/tabs components. Native controls keep Angular form support.
- [Lustre](../README.md#use-with-lustre): the unchanged root Gleam package.

Each new adapter covers Root, Button, Input, Textarea, Select, Card, Badge, Message,
Dialog, Tabs and CodeEditor. Other components are available through `View`.
New selects remain native rather than invoking the DOM-mutating enhanced picker.

Applications own selected tabs, dialog state, form values and business logic.
Dialog headers support desktop pointer dragging, clamp to the viewport and reset
their position on close. Drag listeners are scoped to each open dialog and removed
on close or unmount. Touch layouts keep their normal centred placement.
Dialogs request a close. Commit that request in application state. Tabs support
arrow keys, Home/End, disabled skipping and RTL. Panels remain mounted when hidden.

Root supports `light`, `dark` and `system` themes and the existing `rounded`,
`square`, `playful` and `fantasy` appearances. The stylesheet is identical across
integrations, with no framework-specific palette.

## Vanilla JavaScript

`@meridian-ui/core` exports the small shared theme, tab, dialog and overlay helpers.
It can be imported without a browser. DOM helpers need actual browser elements.
Use `@meridian-ui/core/legacy` for existing data-attribute interactions:

```js
import { mount } from "@meridian-ui/core/legacy";
const dispose = mount(
  "my-meridian-root",
  () => {},
  () => {},
);
// Call dispose when the application removes this root.
```

See `examples/adapters/vanilla/` for the markup and caller-owned updates. Never
mount the legacy enhancer over React, Vue, Angular or Reagent-owned children.

## Shared component trees

Each adapter also exposes `View` for canonical component trees. The framework owns
an empty host and application state. Meridian owns the host's descendants and
their interactions. This is an explicit DOM boundary, not a second set of native
framework components. Do not pass framework children into it or mount the legacy
enhancer over it. Include a `.meridian-ui` root inside the tree for widget behaviour.

```tsx
import { useState } from "react";
import { View } from "@meridian-ui/react";
import { list, node, properties, text } from "@meridian-ui/core/data";
import { primary } from "@meridian-ui/core/components/button";

export function Counter() {
  const [count, setCount] = useState(0);
  const tree = node<number>("section", { className: "meridian-ui" }, [
    primary(
      properties({ onClick: () => count + 1 }),
      list([text(String(count))]),
    ),
  ]);
  return <View tree={tree} onMessage={setCount} />;
}
```

Builders retain Gleam's argument order. Use `list`, `Some` and `none` from
`@meridian-ui/core/data` for canonical values. Declarations come from the compiler.
Event callbacks receive the browser event and return a message for caller state.

- Vue: supply `tree` and handle `message`. Use `shallowRef` for compiled values.
- Angular: import `View`, then use
  `<meridian-view [tree]="tree()" (message)="changed($event)" />`.
- Reagent: use `[ui/view {:tree tree :on-message changed}]` with JavaScript trees.
- Vanilla: `mountView(host, tree, onMessage)` from `@meridian-ui/core/view` returns
  `update(tree)` and `dispose()`. The host must be empty and unowned.

The caller handles business logic. Gleam `update` functions return Lustre effects:
pass them to `runEffect(effect, dispatch, root)` from `@meridian-ui/core/view`.
Paint effects run after the next frame. Unmounting disposes the renderer and widget
resources. `View` renders an empty host during SSR. Use native adapters when
server-rendered component markup is needed.

## Catalogue in every framework

The catalogue's technology selector runs every example through a small host in
`examples/catalogue/hosts/`. Each host keeps the example model in its framework:
a closure for vanilla JavaScript, React state, a Vue `shallowRef`, an Angular
signal or a Reagent atom. The page shows that host, how to mount it and the
example view in the selected language.

Example views come from the compiled Gleam definitions. The site build rewrites
that JavaScript into readable script and ClojureScript, so they can't drift from
the running example. A Gleam construct the translator doesn't know fails the build.
`npm run test:site:technologies` checks that each host renders the same DOM as
Lustre, before and after a preset, for all 106 entries.

## Code editor

All integrations share a lazy, locally bundled Monaco engine and caller-owned
text. Include the canonical CSS and place the editor inside a `.meridian-ui`
root. The engine follows that root's theme and accent. Monaco shares one syntax
theme across editors on a page. Workers need `worker-src blob:` in a strict CSP.
Its bundled stylesheet is inserted on first mount. Set
`--meridian-code-editor-height` to change the default 20rem height.

- Lustre: `code_editor.view(id, label, language, value, Changed, attrs)`, then
  `code_editor.mount(id)`. Keep and call the returned disposer. `view_with` accepts
  `Options` for read-only mode, line numbers, wrapping and the minimap.
- React: `<CodeEditor value={code} onChange={setCode} language="typescript" label="Code" />`.
- Vue: `<CodeEditor v-model="code" language="typescript" label="Code" />`.
- Angular: `<meridian-code-editor [formControl]="code" language="typescript" label="Code" />`.
  Import `CodeEditor` and `ReactiveFormsModule`. Signal bindings can use `[value]`
  and `(valueChange)` instead. Form disabled and touched states are supported.
- Reagent: `[ui/code-editor {:value @code :on-change #(reset! code %) :language "clojure" :label "Code"}]`.
- Vanilla: `mountCodeEditor(host, { value, onChange, language, label })` from
  `@meridian-ui/core/code-editor` returns `ready`, `update(options)` and `dispose()`.
  The host must be empty and unowned. The promise settles after the engine loads
  or a plain-text fallback is retained, indicated by `data-editor-state="error"`.

Native bindings also accept `readOnly`, `disabled`, `lineNumbers`, `wordWrap` and
`minimap`. Reagent uses kebab-case prop names. Tab indents inside Monaco.
Ctrl+M toggles Tab navigation, or Ctrl+Shift+M on macOS. Unknown language IDs
use plain text. Loading or failing to load the engine does not discard edits.

## Run and verify the examples

```sh
npm run build:adapter-examples
npm run serve:adapters
npm run test:adapters
npm run test:adapters:browser
npm run test:views:browser
npm run build:site
npm run test:catalogue-views
npm run test:site:technologies
```

Reagent and catalogue builds need Java 21 and Clojure CLI 1.12.5.1664. The other builds only need Node. The browser
suite needs Playwright's Chromium, Firefox and WebKit. `BROWSER=chromium` and
`ADAPTER=react` select a focused run after building the gallery.

The suite covers native editing and validation, controlled updates, keyboard tabs,
modal focus and Escape, unmount/remount, light/dark themes, RTL, desktop/narrow
layouts, emulated portrait/landscape touch and automated accessibility checks. It also measures in-page click/key to
painted updates with reduced motion, using an initial p95 budget of 100ms. These
new integrations have no previous baseline. There is no claimed speed-up.

## Versioning and releases

`npm run check:versions` keeps the Gleam package, all four npm packages, their Core
dependencies and the lockfile aligned. Use matching source and npm assets in apps.

Quality builds packages, catalogue assets and browser fixtures once. Browser jobs
download that build instead of recompiling it. Pages uses the same successful
`main` build. The packed-consumer test installs the tarballs kept in the
`npm-packages` workflow artifact, outside the workspaces.

The manual `Prepare npm release` workflow defaults to verification and tarballs
only. Before enabling publication, confirm ownership of the `@meridian-ui` scope,
choose a root licence and add its identifier to each npm package. Publication
refuses missing licence metadata. Configure the `npm` environment with required
reviewers and an `NPM_TOKEN`, or npm trusted publishing for this workflow.
