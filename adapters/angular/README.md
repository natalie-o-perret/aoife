# Meridian for Angular

Standalone Angular 21 directives and components, using the same Meridian core and
stylesheet as the other adapters. No global mount is needed.

## Install

Choose your package manager in an existing Angular 21 application:

Registry publication is pending. Use the tested tarballs until release.
See [installation](https://github.com/natalie-o-perret/meridian/blob/main/docs/installation.md).

```sh
npm install @meridian-ui/core @meridian-ui/angular
yarn add @meridian-ui/core @meridian-ui/angular
pnpm add @meridian-ui/core @meridian-ui/angular
bun add @meridian-ui/core @meridian-ui/angular
```

## Components

Import `@meridian-ui/core/styles.css` once in your application's global styles.
Import the standalone classes you use from `@meridian-ui/angular`:

| Export       | Host                         | Inputs                                                                                  |
| ------------ | ---------------------------- | --------------------------------------------------------------------------------------- |
| `Root`       | `[meridianRoot]`             | `theme` light/dark/system, `appearance` rounded/square/playful/fantasy                  |
| `Button`     | `button[meridianButton]`     | `variant` default/primary/text/icon, `type` defaults to button                          |
| `Input`      | `input[meridianInput]`       | Native attributes and Angular forms                                                     |
| `Textarea`   | `textarea[meridianTextarea]` | Native attributes and Angular forms                                                     |
| `Select`     | `select[meridianSelect]`     | Native select and options                                                               |
| `Card`       | `section[meridianCard]`      | Native attributes                                                                       |
| `Badge`      | `[meridianBadge]`            | `tone` success/warning/danger/accent                                                    |
| `Message`    | `[meridianMessage]`          | `tone` info/success/warning/danger, `role` defaults to status                           |
| `Dialog`     | `dialog[meridianDialog]`     | Required `id`, `title`, controlled `open` and `openChange`                              |
| `Tabs`       | `meridian-tabs`              | Required `id`, `label`, `items`, controlled `value` and `valueChange`, `orientation`    |
| `CodeEditor` | `meridian-code-editor`       | `value` / `valueChange`, label, language and editor options, or an Angular form control |

`Root` defaults to light and rounded. Native controls keep their element identity,
events, names, constraints and refs. Use `formControl`, `formControlName` or `ngModel`
on the actual input/select/textarea with your usual Angular forms imports.

`CodeEditor` provides a `ControlValueAccessor` for `formControl`, disabled and
touched state. Import `ReactiveFormsModule` when using reactive forms.
See [code editor setup](https://github.com/natalie-o-perret/meridian/blob/main/docs/frameworks.md#code-editor).

## Controlled components

The caller owns state. Bind `[open]` and `(openChange)`, or use `[(open)]`.
Escape and the close button emit `false`. The native dialog stays mounted and
returns focus when closed. Destruction closes it and disposes Angular listeners.
Use property binding for `open`, not the native static `open` attribute.

```html
<dialog meridianDialog id="confirm" title="Confirm" [(open)]="open">
  <button meridianButton (click)="open = false">Confirm</button>
</dialog>
```

Tabs accept `readonly TabItem[]`. Each item has a unique string `value`, `label`,
optional `disabled`, and a `content: TemplateRef<unknown>`. Project named Angular
templates and reference them in the items. Every panel remains mounted when hidden.
Keyboard navigation uses the shared core, including disabled skipping and inherited RTL.

```html
<meridian-tabs
  id="details"
  label="Details"
  [(value)]="value"
  [items]="[
    { value: 'first', label: 'First', content: first },
    { value: 'second', label: 'Second', content: second }
  ]"
>
  <ng-template #first>First panel</ng-template>
  <ng-template #second>Second panel</ng-template>
</meridian-tabs>
```

## Build and verify

From the repository root with Node 24:

```sh
npm ci --ignore-scripts
npm run typecheck:adapters
npm run test:adapters
ADAPTER=angular npm run build:adapter-examples
ADAPTER=angular npm run test:adapters:browser
npm run serve:adapters
```

The library emits partial Angular declarations and `.d.ts` files to `dist/`.
Angular applications link the library through their normal build.
The demo imports `@angular/compiler` for JIT linking only and bootstraps zonelessly.
The shared server prints the example gallery URL.
Browser tests need Playwright's matching Chromium, Firefox and WebKit binaries.
`BROWSER=chromium` selects a focused run. Full runs include desktop, narrow RTL,
touch portrait and touch landscape, with reduced motion and a 100ms p95 budget.
Measurements start on a fresh page, with 1 cold and 20 warm samples
per action. Raw samples, environment details and screenshots go in ignored
`test-results/adapters/` files. These are initial measurements, not a speed-up.
Additional fixtures verify ReactiveFormsModule, native form data, controlled
intents, hidden panel state and system-theme cleanup.
Touch is emulated, not real-device testing. Firefox supports touch events here
but not full mobile viewport emulation.
