import * as cache from "@meridian-ui/core/runtime/lustre/lustre/vdom/cache.mjs";
import { diff } from "@meridian-ui/core/runtime/lustre/lustre/vdom/diff.mjs";
import { Reconciler } from "@meridian-ui/core/runtime/lustre/lustre/vdom/reconciler.ffi.mjs";
import { none } from "@meridian-ui/core/runtime/lustre/lustre/element.mjs";
import { perform } from "@meridian-ui/core/runtime/lustre/lustre/effect.mjs";
import { viewLifecycle } from "./view-lifecycle.mjs";

const mounted = new WeakSet();

export function mountView(host, initial, dispatch) {
  if (mounted.has(host) || host.childNodes.length)
    throw new Error("Meridian views require an empty, unowned host");
  let active = true;
  let tree = initial;
  let events = cache.from_node(tree);
  const renderer = new Reconciler(
    host,
    (event, path, name) => cache.decode(events, path, name, event),
    (event, decoded) => {
      if (!active) return;
      const [next, result] = cache.dispatch(events, decoded);
      events = next;
      if (!result.isOk()) return;
      const handler = result[0];
      if (handler.prevent_default) event.preventDefault();
      if (handler.stop_propagation) event.stopPropagation();
      dispatch(handler.message);
    },
  );
  renderer.mount(tree);
  mounted.add(host);
  const lifecycle = viewLifecycle(host);
  const render = (next) => {
    const change = diff(events, tree, next);
    events = change.cache;
    tree = next;
    renderer.push(change.patch, cache.memos(events));
    lifecycle.sync();
  };
  return {
    update(next) {
      if (active) render(next);
    },
    dispose() {
      if (!active) return;
      active = false;
      lifecycle.dispose();
      render(none());
      host.replaceChildren();
      mounted.delete(host);
    },
  };
}

/** Runs a Lustre effect returned by a caller-owned update function. */
export function runEffect(effect, dispatch, root) {
  const ignore = () => {};
  perform(effect, dispatch, ignore, ignore, () => root, ignore, ignore, ignore);
  const actions = { dispatch, root: () => root };
  const run = (tasks) => {
    for (const task of tasks) task(actions);
  };
  const view = root.ownerDocument.defaultView;
  view.requestAnimationFrame(() => {
    run(effect.before_paint);
    view.setTimeout(() => run(effect.after_paint));
  });
}
