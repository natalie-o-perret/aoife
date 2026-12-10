# Meridian for React

React 18.3.1 components backed by `@meridian-ui/core` and Meridian's canonical CSS.
No legacy DOM enhancer runs inside React-owned elements.

## Install

Choose your package manager in an existing React 18.3 application:

Registry publication is pending. Use the tested tarballs until release.
See [installation](https://github.com/natalie-o-perret/meridian/blob/main/docs/installation.md).

```sh
npm install @meridian-ui/core @meridian-ui/react
yarn add @meridian-ui/core @meridian-ui/react
pnpm add @meridian-ui/core @meridian-ui/react
bun add @meridian-ui/core @meridian-ui/react
```

Import the shared CSS once.

## Quick start

```tsx
import { Root, Button, Input, Dialog, Tabs } from "@meridian-ui/react";
import "@meridian-ui/core/styles.css";

<Root theme="system" appearance="rounded">
  <label>
    Name
    <Input name="name" required />
  </label>
  <Button variant="primary" onClick={save}>
    Save
  </Button>
  <Dialog id="confirm" title="Confirm" open={open} onOpenChange={setOpen}>
    <Button onClick={() => setOpen(false)}>Confirm</Button>
  </Dialog>
  <Tabs
    id="settings"
    label="Settings"
    value={tab}
    onValueChange={setTab}
    items={[{ value: "general", label: "General", panel: <p>Settings</p> }]}
  />
</Root>;
```

## API

- `Root`: native div props plus `theme` (`light`, `dark`, `system`) and
  `appearance` (`rounded`, `square`, `playful`, `fantasy`). Defaults: light/rounded.
- `Button`: native button props plus `variant` (`default`, `primary`, `text`, `icon`).
  Its default type is `button`. Give icon-only buttons an accessible name.
- `Input`, `Textarea`, `Select`: native props and native form behaviour.
- `Card`: a section. `Badge`: a span with `tone` (success/warning/danger/accent).
- `Message`: a div with `tone` (info/success/warning/danger), default role `status`.
- `Dialog`: required `id`, string `title`, boolean `open`, `onOpenChange(boolean)`.
  Close, Escape and native form closes request `false`. Commit that state in the
  caller. `onCancel` can prevent the Escape intent. `onClose` remains a native event.
- `Tabs`: required `id`, string `label`, `value`, `items`, `onValueChange(string)`.
  Each item has a unique string `value`, React `label`, React `panel` and optional
  `disabled`. Optional `orientation` is horizontal (default) or vertical.
  Panels stay mounted. Core helpers supply keyboard navigation, disabled skipping
  and inherited RTL. Missing or disabled values display the 1st enabled item.

Native-element components forward refs to their outer element and merge `className`.
`CodeEditor` takes controlled `value` / `onChange(string)`, `label`, `language`,
`readOnly`, `disabled`, `lineNumbers`, `wordWrap` and `minimap`. It owns the editor
DOM and disposes it on unmount. See [code editor setup](https://github.com/natalie-o-perret/meridian/blob/main/docs/frameworks.md#code-editor).
Application state and events remain caller-owned. IDs must be unique in the page.
Focus the dialog opener in its click handler when pointer clicks must restore
opener focus on browsers that do not focus clicked buttons, such as Safari.

## Checks and example

From the repository root after `npm ci --ignore-scripts`:

```sh
npm run typecheck:adapters
npm run test:adapters
ADAPTER=react npm run build:adapter-examples
ADAPTER=react npm run test:adapters:browser
npm run serve:adapters
```

The shared browser suite uses Chromium, Firefox and WebKit. `BROWSER=chromium`
selects one engine. It covers native refs/forms, controlled intents, cleanup,
desktop/narrow layouts and emulated portrait/landscape taps. Initial in-page
click/key-to-paint samples and screenshots stay in `test-results/adapters/`, with
a 100ms p95 budget and no previous baseline. Hardware input latency and real-device
behaviour are not measured.

## Limits

Native wrappers cover the initial shared components and CodeEditor. `View` renders
other canonical component trees without claiming native React component parity.
Select stays native. Dialog requires native `showModal` support and opens after
hydration, not in server HTML. System theme initially renders light on the server
and observes the browser preference after mounting. CSS loading is caller-owned.
The library is ESM-only. It does not import React DOM or access browser globals
during SSR. No framework-specific stylesheet, persistence or application store.
