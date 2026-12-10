# Meridian Core

Shared components, styles, local font assets and browser interactions for
Meridian. Framework packages reuse this same runtime and stylesheet.

## Install

Registry publication is pending. Until release, install the tested Core tarball.
See the [installation guide](https://github.com/natalie-o-perret/meridian/blob/main/docs/installation.md).

```sh
npm install @meridian-ui/core
yarn add @meridian-ui/core
pnpm add @meridian-ui/core
bun add @meridian-ui/core
```

Import the shared CSS once:

```js
import "@meridian-ui/core/styles.css";
```

Use the framework adapter for framework-owned DOM. For caller-owned canonical
trees, use `@meridian-ui/core/view` and the typed builders in
`@meridian-ui/core/components/*`. For existing vanilla markup, the legacy enhancer
is available through `@meridian-ui/core/legacy`.

Never run the legacy enhancer over React, Reagent, Vue or Angular-owned children.
Application state, form values, validation and networking remain caller-owned.

[Catalogue](https://natalie-o-perret.github.io/meridian/)
| [Documentation](https://github.com/natalie-o-perret/meridian/tree/main/docs)
