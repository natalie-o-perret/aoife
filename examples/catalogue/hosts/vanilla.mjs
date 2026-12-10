import { mountView, runEffect } from "@aoife/core/view";

// Plain JavaScript owns the model. Aoife owns the DOM inside `host`.
export function start(host, example) {
  let model = example.initial;
  const dispatch = (message) => {
    const [next, effect] = example.update(model, message);
    model = next;
    view.update(example.view(model));
    runEffect(effect, dispatch, host);
  };
  const view = mountView(host, example.view(model), dispatch);
  return () => view.dispose();
}
