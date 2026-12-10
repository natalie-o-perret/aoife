# Develop and verify Aoife

Use Node 24 from `.nvmrc`, Gleam 1.19.2, Java 21 and Clojure CLI 1.12.5.1664.
The complete catalogue builds a Reagent host, so Java/Clojure are required even
when working on the documentation site.

## Catalogue

```sh
npm ci --ignore-scripts
npm run build:site
npm run serve:site
```

Open the printed `/aoife/` URL. The static output is `dist/`. The public
catalogue runs 106 entries in Lustre, vanilla JavaScript, React, Reagent, Vue and
Angular. Its technology selector switches the live preview, source, API and setup.
Choose **Technology** in the header. On narrow screens, open **Components** to
find the same selector above the component search.

The inventory comes from `COMPONENTS.md`. Snippets come from compiled
`examples/catalogue/` definitions, with per-framework hosts and compiler-derived
types. Unsupported source translation fails the build instead of inventing an API.
Every entry has editable properties, distinct presets and a reset. Edits preserve
unrelated state. Reset reloads the example.

Engines load with their components, not with the documentation shell. Full source
and detailed API disclosures stay lazy. Checks retain 90kB shell and 40kB preview
bootstrap gzip budgets. Scripts are content-hashed and stylesheets are versioned.

## Native adapter examples

```sh
npm run build:adapter-examples
npm run serve:adapters
```

Use `ADAPTER=react` or `ADAPTER=reagent,reagent2` for a focused build. Other
framework adapters do not need a Gleam or Clojure compiler in consuming apps.

## Full checks

```sh
npm ci --ignore-scripts
npx playwright install --with-deps chromium firefox webkit
make browser-check
```

This runs formatting, type checks, Gleam and Node tests, packed consumers,
reproducible engines, catalogue coverage and browser fixtures with automated WCAG
checks. Assets build once before browser coverage. `make check` covers non-browser
verification, including the pinned formatter.

Focused runs use `BROWSER=chromium`, `SUITE=selection,data`, `ADAPTER=react` or
catalogue `WIDTH=1440` / `WIDTH=320`. They do not replace full UI coverage.
Native adapter tests cover state, forms, refs, focus, RTL, unmount/remount and
emulated touch. Timing checks retain the 100ms p95 budget. Run timing checks
without competing browser jobs. Emulation is not real-device or screen-reader testing.

CI archives one verified browser build and the actual tested npm packages.
Pages deploys the successful main build without recompiling. Browser checks use
only local assets. Set the repository's Pages source to GitHub Actions.

CI pins Ubuntu 24.04 to match the local Playwright environment, caches npm and
browser downloads, and cancels superseded quality runs. Shared catalogue layout
checks run once per browser, in the mobile cell. Failure screenshots have a bounded
capture time and cannot replace the original error. The verified build excludes
compiler-private symlinks so it can be replayed outside the original runner.

Catalogue CI routes are partitioned with `SHARD=1/2` and `SHARD=2/2` at each
viewport. The first shard owns navigation, interaction and shared viewport checks.
Together they retain every route and preset. An unsharded local run still checks
everything. Framework catalogue parity runs separately from native adapter and
timing checks, so those jobs can use independent runners without measurement noise.
