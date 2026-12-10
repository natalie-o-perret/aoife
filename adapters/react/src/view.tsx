import { useEffect, useLayoutEffect, useRef } from "react";
import { mountView, type View as MountedView } from "@aoife/core/view";
import type { Tree } from "@aoife/core/data";

const useDomEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface ViewProps<M> {
  tree: Tree<M>;
  onMessage: (message: M) => void;
}

/** React owns this empty host. Aoife owns its descendants. */
export function View<M>({ tree, onMessage }: ViewProps<M>) {
  const host = useRef<HTMLDivElement>(null);
  const mounted = useRef<MountedView<M>>();
  const current = useRef(onMessage);
  current.current = onMessage;
  useDomEffect(() => {
    mounted.current = mountView(host.current!, tree, (message) =>
      current.current(message),
    );
    return () => {
      mounted.current?.dispose();
      mounted.current = undefined;
    };
  }, []);
  useDomEffect(() => mounted.current?.update(tree), [tree]);
  return <div ref={host} />;
}
