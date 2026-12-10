# Aoife Core

Shared components, styles, local font assets and browser interactions for
Aoife. Framework packages reuse this same runtime and stylesheet.

## Install

Registry publication is pending. Until release, install the tested Core tarball.
See the [installation guide](https://github.com/natalie-o-perret/aoife/blob/main/docs/installation.md).

```sh
npm install @aoife/core
yarn add @aoife/core
pnpm add @aoife/core
bun add @aoife/core
```

Import the shared CSS once:

```js
import "@aoife/core/styles.css";
```

Use the framework adapter for framework-owned DOM. For caller-owned canonical
trees, use `@aoife/core/view` and the typed builders in
`@aoife/core/components/*`. For existing vanilla markup, the legacy enhancer
is available through `@aoife/core/legacy`.

Never run the legacy enhancer over React, Reagent, Vue or Angular-owned children.
Application state, form values, validation and networking remain caller-owned.

[Catalogue](https://natalie-o-perret.github.io/aoife/)
| [Documentation](https://github.com/natalie-o-perret/aoife/tree/main/docs)
