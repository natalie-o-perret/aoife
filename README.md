# Aoife

Shared UI components, styles and browser interactions for Lustre, vanilla
JavaScript, React, Reagent, Vue and Angular.

[Explore the catalogue](https://natalie-o-perret.github.io/aoife/)
| [Documentation](docs/README.md)
| [Component reference](COMPONENTS.md)

Aoife includes 106 catalogue entries, a lazy local Monaco editor and about
11,000 pack icons. Applications own their data, state, validation and networking.
Controls preserve native form values, keyboard editing and browser fallbacks.
TreeTable supports custom node labels and icons, with a five-level file hierarchy
in the catalogue, checkbox selection, sibling sorting and drag-and-drop column reordering.
Table includes a mixed-state select-page checkbox. Both tables support chosen
frozen start/end columns through `aoife/frozen_columns`.
Empty tables show "No data". `table.empty_message(text)` customises the message
for both table types when the browser enhancer is mounted.
Devicon provides language and tool logos, including F#, Kotlin, Java and Clojure.

## Install

> Registry releases are not published yet. Use the tested local tarballs until
> publication. The commands below are the standard package-manager interface for
> the release. See [installation](docs/installation.md) for all frameworks and
> package managers.

Choose your framework package. For an existing React 18.3 application:

```sh
npm install @aoife/core @aoife/react
```

```sh
yarn add @aoife/core @aoife/react
```

```sh
pnpm add @aoife/core @aoife/react
```

Import the shared stylesheet once:

```ts
import "@aoife/core/styles.css";
```

## Frameworks

| Integration        | Package or source         | Guide                                                                     |
| ------------------ | ------------------------- | ------------------------------------------------------------------------- |
| Lustre 5.7         | `aoife`                   | [Gleam setup](docs/lustre.md)                                             |
| Vanilla JavaScript | `@aoife/core`             | [Shared helpers and DOM ownership](docs/frameworks.md#vanilla-javascript) |
| React 18.3         | `@aoife/react`            | [React](adapters/react/README.md)                                         |
| Reagent 1.3 / 2.0  | `aoife.reagent` and React | [Reagent](adapters/reagent/README.md)                                     |
| Vue 3.5            | `@aoife/vue`              | [Vue](adapters/vue/README.md)                                             |
| Angular 21         | `@aoife/angular`          | [Angular](adapters/angular/README.md)                                     |

Native adapters provide common controls, dialogs, tabs and CodeEditor. Their
`View` boundary makes every canonical catalogue component available without
pretending that each one is a separate native framework implementation.
Never run the legacy DOM enhancer over framework-owned children.
Single selects use the shared themed popup in Firefox and WebKit while keeping
native form values and validation. Chromium keeps its styled native picker.
Desktop Firefox also gets the same scrollbar hover widening through a locally
bundled engine. Touch-only devices and forced colours retain native scrollbars.

## Documentation

- [Installation and requirements](docs/installation.md)
- [Migration from the previous names](docs/migration.md)
- [Framework integration and shared trees](docs/frameworks.md)
- [Lustre components and native semantics](docs/lustre-components.md)
- [Native forms](docs/forms.md) and [controlled interactions](docs/interactions.md)
- [Themes, appearance and local assets](docs/theming.md)
- [Shells, panels and lifecycle](docs/layout.md)
- [Catalogue, development and verification](docs/development.md)
- [Package preparation and releases](docs/releases.md)

No Tailwind, remote fonts or CDN assets are required. Advanced engines load
locally and lazily. Preserve their [licence notices](src/aoife/internal/vendor/LICENCES.md).

The APIs are experimental. npm and Hex publication need their own release approval.
