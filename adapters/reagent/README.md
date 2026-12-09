# Meridian for Reagent

The `meridian-ui.reagent` namespace wraps `@meridian-ui/react` with Reagent Hiccup.
It targets Reagent 1.3.0 and 2.0.1 with React 18.3.1. Use the same core stylesheet.
No runtime shadow-cljs or re-frame dependency is required.

Add this directory as a local Clojure dependency, install the npm packages
`@meridian-ui/react`, `@meridian-ui/core`, `react` and `react-dom`, and include
`@meridian-ui/core/styles.css` in your app. In this repository, npm workspaces
already provide these packages after building core and React.

```clojure
(ns app.core
  (:require [meridian-ui.reagent :as ui]
            [reagent.core :as r]))

(defn screen []
  (r/with-let [open (r/atom false)
               tab (r/atom "first")]
    [ui/root {:theme "system" :appearance "rounded"}
     [:label "Name" [ui/input {:name "name" :required true}]]
     [ui/button {:on-click #(reset! open true)} "Open"]
     [ui/dialog {:id "confirm" :title "Confirm" :open @open
                 :on-open-change #(reset! open %)}
      [ui/button {:on-click #(reset! open false)} "Confirm"]]
     [ui/tabs {:id "tabs" :label "Tabs" :value @tab
               :on-value-change #(reset! tab %)
               :items [{:value "first" :label [:strong "First"]
                        :panel [:p "First panel"]}]}]]))
```

Exports: `root`, `button`, `input`, `textarea`, `select`, `card`, `badge`,
`message`, `dialog`, `tabs`. Props use kebab-case: `:class`, `:default-value`,
`:on-change`, `:on-open-change`, `:on-value-change`, `:aria-label`.
Use string item values and enum props such as `:tone "success"`.
Tabs convert Hiccup item labels and panels into React elements.
Other component children are ordinary Hiccup. Native attributes, form values,
event objects and `:ref` callbacks reach the native elements unchanged.
Controlled fields flush Reagent updates after `:on-change`/`:on-input` so React
does not restore an outdated value or move the caret during fast typing.

## Dev and tests

Build core and React as described in `../react/README.md`, then from this directory:

```sh
clojure -M:dev -m shadow.cljs.devtools.cli compile example browser-test test
node dist/test.cjs
clojure -M:dev:reagent2 -m shadow.cljs.devtools.cli compile example browser-test test
node dist/test.cjs
```

For live development, run `clojure -M:dev -m shadow.cljs.devtools.cli watch example`.
Serve the repository root and visit `/examples/adapters/reagent/`.
The example uses `reagent.dom.client` and React 18's `createRoot` API for both versions.
Run the identical example acceptance checks from the repository root:

```sh
FRAMEWORK=reagent node examples/adapters/react/browser.mjs
node adapters/reagent/test/browser.mjs
```

`deps.edn` keeps the compiler and test sources in the dev alias. The Reagent 2
alias overrides only the Reagent version. Shadow resolves npm packages from the
root workspace. The node-test target bundles ESM dependencies rather than trying
to require the ESM-only React package.
Use the React README's browser-path and viewport environment variables for these
checks too. Set `REAGENT_VERSION=1.3.0` or `2.0.1` to label benchmark evidence.

## Limits

The same native-dialog, SSR, theme and component coverage limits as the React
adapter apply. Labels must be supplied by callers. The adapter does not mount
an application, run legacy DOM enhancement or own application state.
