import { StrictMode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { runEffect } from "@aoife/core/view";
import { View } from "@aoife/react";
import type { Example } from "./example";

// React owns the model. Aoife owns the DOM inside <View>.
function CatalogueExample(props: { example: Example; host: HTMLElement }) {
  const { example, host } = props;
  const model = useRef(example.initial);
  const [tree, setTree] = useState(() => example.view(model.current));
  const dispatch = (message: unknown) => {
    const [next, effect] = example.update(model.current, message);
    model.current = next;
    setTree(example.view(next));
    runEffect(effect, dispatch, host);
  };
  return <View tree={tree} onMessage={dispatch} />;
}

export function start(host: HTMLElement, example: Example) {
  const root = createRoot(host);
  root.render(
    <StrictMode>
      <CatalogueExample example={example} host={host} />
    </StrictMode>,
  );
  return () => root.unmount();
}
