# Meridian for React

React 18.3.1 components backed by `@meridian-ui/core` and Meridian's canonical CSS.
No legacy DOM enhancer runs inside React-owned elements.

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

All components forward refs to their native outer element and merge `className`.
Application state and events remain caller-owned. IDs must be unique in the page.
Focus the dialog opener in its click handler when pointer clicks must restore
opener focus on browsers that do not focus clicked buttons, such as Safari.

## Checks and example

From the repository root after `npm ci --ignore-scripts`:

```sh
npm run build:core
npx tsc -p adapters/react/tsconfig.json
npx esbuild adapters/react/src/index.ts --bundle --packages=external --format=esm --platform=neutral --target=es2022 --outfile=adapters/react/dist/index.js
npx tsc --noEmit --jsx react-jsx --module nodenext --moduleResolution nodenext --strict --skipLibCheck --target ES2022 adapters/react/test/consumer.tsx examples/adapters/react/main.tsx
node --test adapters/react/test/*.test.mjs
npx esbuild examples/adapters/react/main.tsx --bundle --format=esm --outfile=examples/adapters/react/dist/main.js
node examples/adapters/react/browser.mjs
```

The focused browser checks use Playwright Chromium. Set
`CHROMIUM_EXECUTABLE_PATH` to an existing native browser when needed. `WIDTH=320
MOBILE=1` exercises narrow touch mode. Serve the repository root and visit
`/examples/adapters/react/` to use the example yourself.
The example checker records cold/warm programmatic click-to-paint samples under
its ignored `dist/` directory, with a 100ms p95 budget and no previous baseline.
Touch-mode acceptance also exercises real emulated taps. Hardware input latency
and real-device behaviour are not measured by this script.

## Limits

This initial adapter covers the 10 shared components, not every Gleam widget.
Select stays native. Dialog requires native `showModal` support and opens after
hydration, not in server HTML. System theme initially renders light on the server
and observes the browser preference after mounting. CSS loading is caller-owned.
The library is ESM-only. It does not import React DOM or access browser globals
during SSR. No framework-specific stylesheet, persistence or application store.
