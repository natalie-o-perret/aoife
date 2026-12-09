import { createApp, h, shallowRef } from "vue";
import { runEffect } from "@meridian-ui/core/view";
import { View } from "@meridian-ui/vue";
import type { Example } from "./example";

// Vue owns the model. Meridian owns the DOM inside <MeridianView>.
export function start(host: HTMLElement, example: Example) {
  const app = createApp({
    setup() {
      let model = example.initial;
      const tree = shallowRef(example.view(model));
      const dispatch = (message: unknown) => {
        const [next, effect] = example.update(model, message);
        model = next;
        tree.value = example.view(next);
        runEffect(effect, dispatch, host);
      };
      return () => h(View, { tree: tree.value, onMessage: dispatch });
    },
  });
  app.mount(host);
  return () => app.unmount();
}
