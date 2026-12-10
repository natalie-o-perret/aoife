import { snippet_markup } from "../examples/catalogue/build/dev/javascript/meridian_catalogue/catalogue_docs.mjs";
import { hostFile } from "./technologies.mjs";

const repository = "https://github.com/natalie-o-perret/meridian";
const counterTree = `const tree = (count: number) =>
  node<number>("section", { className: "meridian-ui" }, [
    primary(
      properties({ onClick: () => count + 1 }),
      list([text(\`Count \${count}\`)]),
    ),
  ]);`;
const imports = `import { list, node, properties, text } from "@meridian-ui/core/data";
import { primary } from "@meridian-ui/core/components/button";`;

const guides = {
  vanilla: {
    language: "javascript",
    counter: `import "@meridian-ui/core/styles.css";
import { mountView } from "@meridian-ui/core/view";
${imports}

let count = 0;
${counterTree.replace("(count: number)", "()").replace("node<number>", "node")}
const view = mountView(document.getElementById("app"), tree(), (next) => {
  count = next;
  view.update(tree());
});`,
  },
  react: {
    language: "typescript",
    counter: `import "@meridian-ui/core/styles.css";
import { useState } from "react";
import { View } from "@meridian-ui/react";
${imports}

${counterTree}

export function Counter() {
  const [count, setCount] = useState(0);
  return <View tree={tree(count)} onMessage={setCount} />;
}`,
  },
  reagent: {
    language: "clojure",
    counter: `(ns app.counter
  (:require ["@meridian-ui/core/data" :as data]
            ["@meridian-ui/core/components/button" :as button]
            [meridian-ui.reagent :as ui]
            [reagent.core :as r]))

(defn tree [count]
  (data/node "section" #js {:className "meridian-ui"}
             #js [(button/primary
                   (data/properties #js {:onClick #(inc count)})
                   (data/list #js [(data/text (str "Count " count))]))]))

(defn counter []
  (r/with-let [count (r/atom 0)]
    [ui/view {:tree (tree @count) :on-message #(reset! count %)}]))`,
  },
  vue: {
    language: "typescript",
    counter: `import "@meridian-ui/core/styles.css";
import { defineComponent, h, shallowRef } from "vue";
import { View } from "@meridian-ui/vue";
${imports}

${counterTree}

export const Counter = defineComponent(() => {
  const count = shallowRef(0);
  return () =>
    h(View, {
      tree: tree(count.value),
      onMessage: (next: number) => (count.value = next),
    });
});`,
  },
  angular: {
    language: "typescript",
    counter: `import { Component, computed, signal } from "@angular/core";
import { View } from "@meridian-ui/angular";
${imports}

${counterTree}

@Component({
  selector: "app-counter",
  imports: [View],
  template: \`<meridian-view [tree]="tree()" (message)="count.set($any($event))" />\`,
})
export class Counter {
  readonly count = signal(0);
  readonly tree = computed(() => tree(this.count()));
}`,
  },
};

/** How an application starts this example with its framework host. */
export function mountSnippet(entry, technology) {
  const file = hostFile(technology).split("/").at(-1);
  const module = `./catalogue/${entry.family}`;
  if (technology === "reagent")
    return `(ns app.core
  (:require ["${module}" :as ${entry.family}]
            [meridian-catalogue.reagent :as catalogue]))

(def dispose
  (catalogue/start (js/document.getElementById "app")
                   (${entry.family}/example "${entry.id}")))`;
  return `import { example } from "${module}";
import { start } from "./${file.replace(/\.\w+$/, "")}";

const dispose = ${technology === "angular" ? "await " : ""}start(
  document.getElementById("app"),
  example("${entry.id}"),
);`;
}

/** Setup steps for the selected framework. Lustre keeps its own page. */
export function gettingStartedMarkup(technology, name) {
  const { counter, language } = guides[technology];
  const adapter = technology === "reagent" ? "react" : technology;
  const packages =
    technology === "vanilla"
      ? "@meridian-ui/core"
      : `@meridian-ui/core @meridian-ui/${adapter}`;
  const styles =
    technology === "reagent"
      ? snippet_markup(
          "Stylesheet link",
          "html",
          '<link rel="stylesheet" href="./meridian-ui/meridian-ui.css" />',
        )
      : snippet_markup(
          "Stylesheet import",
          "javascript",
          'import "@meridian-ui/core/styles.css";',
        );
  return `
    <header class="docs-component-heading">
      <p class="eyebrow">Meridian UI</p><h1>Getting started with ${name}</h1>
      <p class="docs-lead">Install Meridian, load the styles and render a component tree that ${name} owns.</p>
    </header>
    <div class="docs-setup">
      <section aria-labelledby="setup-packages">
        <h2 id="setup-packages">1. Install the packages</h2>
        <p>Registry publication is pending. Until release, <a href="${repository}/blob/main/docs/installation.md#local-packages">install the tested local tarballs</a>. The commands below are the normal registry interface after publication. Choose one package manager in an existing ${name} application.</p>
        ${snippet_markup("Package managers", "shell", ["npm install", "yarn add", "pnpm add", "bun add"].map((command) => `${command} ${packages}`).join("\n"))}
        <p>Keep your framework's peer dependencies in the application. ${technology === "reagent" ? `Add the matching <a href="${repository}/blob/main/adapters/reagent/README.md#install">Reagent source dependency</a> too.` : ""} See <a href="${repository}/blob/main/docs/installation.md">installation</a> for versions and <a href="${repository}/blob/main/docs/frameworks.md">the framework guide</a> for DOM ownership.</p>
      </section>
      <section aria-labelledby="setup-styles">
        <h2 id="setup-styles">2. Load the styles</h2>
        <p>Load the shared stylesheet once. Keep its <code>fonts/</code> directory beside it.</p>
        ${styles}
      </section>
      <section aria-labelledby="setup-component">
        <h2 id="setup-component">3. Render a component</h2>
        <p>${name} owns the state. Meridian owns the DOM inside the view and mounts tooltips, pickers and keyboard controls itself. Builders keep Gleam's argument order.</p>
        ${snippet_markup(`${name} counter`, language, counter)}
      </section>
      <section aria-labelledby="setup-examples">
        <h2 id="setup-examples">4. Reuse the catalogue examples</h2>
        <p>Every component page runs its live example through the ${name} host in <code>${hostFile(technology)}</code>. The Example panel shows the example code, its host and how to mount it.</p>
      </section>
      <p><a href="#/components/button">Try the Button example</a> or find a component in the navigation.</p>
    </div>`;
}
