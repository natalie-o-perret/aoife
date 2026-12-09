import "@angular/compiler";
import {
  Component,
  computed,
  provideZonelessChangeDetection,
  signal,
} from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { View as AngularView } from "@meridian-ui/angular";
import { createElement, StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { View as ReactView } from "@meridian-ui/react";
import { createApp, h, shallowRef } from "vue";
import { View as VueView } from "@meridian-ui/vue";
import { list, node, text, properties } from "@meridian-ui/core/data";
import { primary } from "@meridian-ui/core/components/button";

const tree = (count) =>
  node("section", { className: "meridian-ui" }, [
    primary(
      properties({ onClick: () => count + 1 }),
      list([text(`Count ${count}`)]),
    ),
    node("input", { value: "editable", "aria-label": "Name" }),
  ]);

function ReactFixture() {
  const [count, setCount] = useState(0);
  return createElement(
    "section",
    {},
    createElement("output", { "aria-label": "Framework count" }, count),
    createElement(ReactView, { tree: tree(count), onMessage: setCount }),
  );
}

const AngularFixture = Component({
  selector: "view-fixture",
  standalone: true,
  imports: [AngularView],
  template: `<output aria-label="Framework count">{{ count() }}</output>
    <meridian-view [tree]="tree()" (message)="count.set($event)" />`,
})(
  class {
    count = signal(0);
    tree = computed(() => tree(this.count()));
  },
);

window.startFramework = async (framework) => {
  const host = document.getElementById("host");
  if (framework === "react") {
    const root = createRoot(host);
    root.render(createElement(StrictMode, {}, createElement(ReactFixture)));
    return () => root.unmount();
  }
  if (framework === "vue") {
    const app = createApp({
      setup() {
        const count = shallowRef(0);
        return () =>
          h("section", {}, [
            h("output", { "aria-label": "Framework count" }, count.value),
            h(VueView, {
              tree: tree(count.value),
              onMessage: (value) => {
                count.value = value;
              },
            }),
          ]);
      },
    });
    app.mount(host);
    return () => app.unmount();
  }
  host.append(document.createElement("view-fixture"));
  const app = await bootstrapApplication(AngularFixture, {
    providers: [provideZonelessChangeDetection()],
  });
  return () => {
    app.destroy();
    host.replaceChildren();
  };
};
