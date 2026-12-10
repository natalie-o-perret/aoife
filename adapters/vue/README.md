# Meridian for Vue 3

Vue components from the same Meridian repository and stylesheet as Lustre,
Reagent, React and Angular. Requires Vue 3.5 or newer.

## Install

Choose your package manager in an existing Vue 3.5 application:

Registry publication is pending. Use the tested tarballs until release.
See [installation](https://github.com/natalie-o-perret/meridian/blob/main/docs/installation.md).

```sh
npm install @meridian-ui/core @meridian-ui/vue
yarn add @meridian-ui/core @meridian-ui/vue
pnpm add @meridian-ui/core @meridian-ui/vue
bun add @meridian-ui/core @meridian-ui/vue
```

## Quick start

```vue
<script setup lang="ts">
import "@meridian-ui/core/styles.css";
import { ref } from "vue";
import {
  Button,
  Dialog,
  Input,
  Root,
  Tabs,
  type TabItem,
} from "@meridian-ui/vue";

const name = ref("");
const open = ref(false);
const tab = ref("first");
const items: TabItem[] = [
  { value: "first", label: "First", panel: "First panel" },
  { value: "second", label: "Second", panel: "Second panel" },
];
</script>

<template>
  <Root theme="system" appearance="rounded">
    <label>Name <Input v-model:value="name" name="name" required /></label>
    <Button @click="open = true">Open dialog</Button>
    <Dialog id="example" title="Example dialog" v-model:open="open">
      <Button @click="open = false">Confirm</Button>
    </Dialog>
    <Tabs id="tabs" label="Example tabs" :items="items" v-model:value="tab" />
  </Root>
</template>
```

The adapter itself uses TypeScript render functions. It needs no SFC compiler.
Import the shared CSS once in your application, including its bundled font asset.
Do not run the legacy Meridian mount/enhancer over Vue-owned children.

## Components

- `Root`: `theme` light/dark/system, `appearance` rounded/square/playful/fantasy.
  System theme subscriptions exist only while needed and are disposed on unmount.
- `Button`: `variant` default/primary/text/icon. Native `type` defaults to button.
- `Input`, `Textarea`: optional `value`, emit native strings with `update:value`.
  Omit `value` for native uncontrolled editing. Native input/change events survive.
- `Select`: native select and option slots. `value` is a string or readonly string
  array for `multiple`. `update:value` preserves native string values, not objects.
  Options and optgroups work in SSR too. Use explicit string option values.
- `Card`: native section. `Badge`: `tone` success/warning/danger/accent.
- `Message`: `tone` info/success/warning/danger, default `role="status"`.
  Supply a different role for urgent messages.
- `Dialog`: required `id`, `title`, `open`. `update:open(false)` requests closure.
  Escape and Close never mutate caller state. Native dialog forms also request
  closure. Dialog content stays mounted. Closing and unmounting preserve native
  focus return. SSR leaves the dialog closed until mounting can call `showModal`.
  Focus the trigger when opening programmatically, as in the browser example.
- `Tabs`: required `id`, `label`, `value`, `items`. `orientation` defaults to
  horizontal. Items have unique string `value`, `label`, optional `disabled` and
  `panel` content or a render function. `update:value` requests automatic
  activation. Core helpers handle Home/End, arrows, disabled skipping and RTL.
  Hidden panels stay mounted, including local form state.
- `CodeEditor`: controlled `modelValue` / `update:modelValue`, or `v-model`.
  Supply a `label` and optional `language`, `readOnly`, `disabled`, `lineNumbers`,
  `wordWrap` and `minimap`. See [code editor setup](https://github.com/natalie-o-perret/meridian/blob/main/docs/frameworks.md#code-editor).

Native attributes, styles, classes, events, disabled states and validation pass
through. Vue template refs return the component instance. Its `$el` is the native
root, so `inputRef.value?.$el.focus()` and `.reportValidity()` remain available.
Use `ref<InstanceType<typeof Input>>()` in TypeScript. No custom form model is used.

## Local checks and example

Run from the repository root with its pinned Node/dependency versions:

```sh
npm ci --ignore-scripts
npm run build:adapters
npm exec -- tsc -p adapters/vue/test/tsconfig.json
npm exec -- tsc -p examples/adapters/vue/tsconfig.json
node --test adapters/vue/test/*.test.mjs
ADAPTER=vue npm run build:adapter-examples
ADAPTER=vue npm run test:adapters:browser
npm run serve:adapters
```

The shared builder emits packages and examples into ignored `dist/` directories.
The browser suite accepts `BROWSER` (comma-separated chromium/firefox/webkit).
It also runs the Vue-specific native-ref, form-data, controlled-intent and system
theme cleanup checks. Benchmark samples and screenshots stay in `test-results/`.
The initial p95 budget is 100ms. There is no earlier adapter baseline.
