# Installation

Meridian's package names stay under `@meridian-ui`, independently of the
[repository name](https://github.com/natalie-o-perret/meridian).

> Registry publication is pending. The commands below document the normal
> installation interface. Until publication, use the tested tarballs described
> under [local packages](#local-packages). Nothing is fetched from a CDN at runtime.

## Choose a package

| Application        | Package                                     | Tested peer                              |
| ------------------ | ------------------------------------------- | ---------------------------------------- |
| Vanilla JavaScript | `@meridian-ui/core`                         | Modern browser                           |
| React              | `@meridian-ui/react`                        | React and React DOM 18.3.1               |
| Vue                | `@meridian-ui/vue`                          | Vue 3.5                                  |
| Angular            | `@meridian-ui/angular`                      | Angular core/common/forms 21.2.27        |
| Reagent            | React package and `adapters/reagent` source | Reagent 1.3.0 or 2.0.1 with React 18.3.1 |
| Lustre             | `meridian_ui` Git dependency                | Gleam 1.19.2 and Lustre 5.7              |

Adapters depend on matching Core versions. Use one version across the Meridian
packages in an application. Do not mix copied runtimes or linked framework instances.

## npm

For an existing React 18.3 application:

```sh
npm install @meridian-ui/core @meridian-ui/react
```

Replace the React adapter with `@meridian-ui/vue` or `@meridian-ui/angular` for
those frameworks. Keep your framework's peer dependencies in the application.
Install Core explicitly when importing its stylesheet, including with pnpm and
Yarn Plug'n'Play. Vanilla applications only need Core.

## Yarn

```sh
yarn add @meridian-ui/core @meridian-ui/react
```

## pnpm

```sh
pnpm add @meridian-ui/core @meridian-ui/react
```

## Bun

```sh
bun add @meridian-ui/core @meridian-ui/react
```

## Load the styles

Import the same stylesheet in every integration:

```ts
import "@meridian-ui/core/styles.css";
```

Put native components inside their adapter's `Root`, or wrap canonical markup in
`.meridian-ui`. The stylesheet loads locally bundled Manrope. If you copy assets
instead of bundling them, preserve the `fonts/` directory beside the stylesheet.
No Tailwind, remote font or framework-specific stylesheet is needed.

Native adapters own their DOM. Do not run `@meridian-ui/core/legacy` over their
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
npm install /path/to/meridian/test-results/packages/meridian-ui-core-0.1.0.tgz /path/to/meridian/test-results/packages/meridian-ui-react-0.1.0.tgz
```

Yarn, pnpm and Bun accept the same tarball paths with `add`. Keep these files in
your application's vendor directory when it needs reproducible installs before
registry publication. Packing avoids duplicate framework instances from links.

For Reagent, add a Git dependency with `:deps/root "adapters/reagent"` and an
immutable `:git/sha`, alongside the matching Core/React npm packages. See the
[Reagent guide](../adapters/reagent/README.md).

For Gleam's Git dependency and copied assets, follow [Lustre setup](lustre.md).
See [releases](releases.md) for registry publication requirements.
