# Installation

Aoife's npm packages use the `@aoife` scope. The Gleam package is `aoife`.
See [migration](migration.md) when upgrading from the previous names.

> Registry publication is pending. The commands below document the normal
> installation interface. Until publication, use the tested tarballs described
> under [local packages](#local-packages). Nothing is fetched from a CDN at runtime.

## Choose a package

| Application        | Package                                     | Tested peer                              |
| ------------------ | ------------------------------------------- | ---------------------------------------- |
| Vanilla JavaScript | `@aoife/core`                               | Modern browser                           |
| React              | `@aoife/react`                              | React and React DOM 18.3.1               |
| Vue                | `@aoife/vue`                                | Vue 3.5                                  |
| Angular            | `@aoife/angular`                            | Angular core/common/forms 21.2.27        |
| Reagent            | React package and `adapters/reagent` source | Reagent 1.3.0 or 2.0.1 with React 18.3.1 |
| Lustre             | `aoife` Git dependency                      | Gleam 1.19.2 and Lustre 5.7              |

Adapters depend on matching Core versions. Use one version across the Aoife
packages in an application. Do not mix copied runtimes or linked framework instances.

## npm

For an existing React 18.3 application:

```sh
npm install @aoife/core @aoife/react
```

Replace the React adapter with `@aoife/vue` or `@aoife/angular` for
those frameworks. Keep your framework's peer dependencies in the application.
Install Core explicitly when importing its stylesheet, including with pnpm and
Yarn Plug'n'Play. Vanilla applications only need Core.

## Yarn

```sh
yarn add @aoife/core @aoife/react
```

## pnpm

```sh
pnpm add @aoife/core @aoife/react
```

## Bun

```sh
bun add @aoife/core @aoife/react
```

## Load the styles

Import the same stylesheet in every integration:

```ts
import "@aoife/core/styles.css";
```

Put native components inside their adapter's `Root`, or wrap canonical markup in
`.aoife`. The stylesheet loads locally bundled Manrope. If you copy assets
instead of bundling them, preserve the `fonts/` directory beside the stylesheet.
No Tailwind, remote font or framework-specific stylesheet is needed.

Native adapters own their DOM. Do not run `@aoife/core/legacy` over their
children. Use the [shared-tree boundary](frameworks.md#shared-component-trees)
when you need canonical builders beyond the native wrapper set.

## Local packages

Maintainers need Node 24, Gleam 1.19.2, Java 21 and Clojure CLI 1.12.5.1664 to
build and verify the whole repository. An npm application does not need Gleam,
Java or Clojure unless it also builds Reagent source.

From a checkout:

```sh
npm ci --ignore-scripts
make check
```

The packed-consumer checks leave the actual tested packages in
`test-results/packages/`. Install Core and the chosen adapter together:

```sh
npm install /path/to/aoife/test-results/packages/aoife-core-0.1.0.tgz /path/to/aoife/test-results/packages/aoife-react-0.1.0.tgz
```

Yarn, pnpm and Bun accept the same tarball paths with `add`. Keep these files in
your application's vendor directory when it needs reproducible installs before
registry publication. Packing avoids duplicate framework instances from links.

For Reagent, add a Git dependency with `:deps/root "adapters/reagent"` and an
immutable `:git/sha`, alongside the matching Core/React npm packages. See the
[Reagent guide](../adapters/reagent/README.md).

For Gleam's Git dependency and copied assets, follow [Lustre setup](lustre.md).
See [releases](releases.md) for registry publication requirements.
