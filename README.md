# Meridian

Shared UI components, styles and browser interactions for Lustre, vanilla
JavaScript, React, Reagent, Vue and Angular.

[Explore the catalogue](https://natalie-o-perret.github.io/meridian/)
| [Documentation](docs/README.md)
| [Component reference](COMPONENTS.md)

Meridian includes 106 catalogue entries, a lazy local Monaco editor and about
10,000 pack icons. Applications own their data, state, validation and networking.
Controls preserve native form values, keyboard editing and browser fallbacks.

## Install

> Registry releases are not published yet. Use the tested local tarballs until
> publication. The commands below are the standard package-manager interface for
> the release. See [installation](docs/installation.md) for all frameworks and
> package managers.

Choose your framework package. For an existing React 18.3 application:

```sh
npm install @meridian-ui/core @meridian-ui/react
```

```sh
yarn add @meridian-ui/core @meridian-ui/react
```

```sh
pnpm add @meridian-ui/core @meridian-ui/react
```

Import the shared stylesheet once:

```ts
import "@meridian-ui/core/styles.css";
```

## Frameworks

| Integration        | Package or source               | Guide                                                                     |
| ------------------ | ------------------------------- | ------------------------------------------------------------------------- |
| Lustre 5.7         | `meridian_ui`                   | [Gleam setup](docs/lustre.md)                                             |
| Vanilla JavaScript | `@meridian-ui/core`             | [Shared helpers and DOM ownership](docs/frameworks.md#vanilla-javascript) |
| React 18.3         | `@meridian-ui/react`            | [React](adapters/react/README.md)                                         |
| Reagent 1.3 / 2.0  | `meridian-ui.reagent` and React | [Reagent](adapters/reagent/README.md)                                     |
| Vue 3.5            | `@meridian-ui/vue`              | [Vue](adapters/vue/README.md)                                             |
| Angular 21         | `@meridian-ui/angular`          | [Angular](adapters/angular/README.md)                                     |

Native adapters provide common controls, dialogs, tabs and CodeEditor. Their
`View` boundary makes every canonical catalogue component available without
pretending that each one is a separate native framework implementation.
Never run the legacy DOM enhancer over framework-owned children.

## Documentation

- [Installation and requirements](docs/installation.md)
- [Framework integration and shared trees](docs/frameworks.md)
- [Lustre components and native semantics](docs/lustre-components.md)
- [Native forms](docs/forms.md) and [controlled interactions](docs/interactions.md)
- [Themes, appearance and local assets](docs/theming.md)
- [Shells, panels and lifecycle](docs/layout.md)
- [Catalogue, development and verification](docs/development.md)
- [Package preparation and releases](docs/releases.md)

No Tailwind, remote fonts or CDN assets are required. Advanced engines load
locally and lazily. Preserve their [licence notices](src/meridian_ui/internal/vendor/LICENCES.md).

The APIs are experimental. npm and Hex publication need their own release approval.
