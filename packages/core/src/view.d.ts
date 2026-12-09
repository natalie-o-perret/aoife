import type { List, Tree } from "./data.js";

export interface View<M> {
  update(tree: Tree<M>): void;
  dispose(): void;
}

/** Owns the DOM inside an empty host. The caller owns state and lifecycle. */
export function mountView<M>(
  host: HTMLElement,
  tree: Tree<M>,
  dispatch: (message: M) => void,
): View<M>;

/** A Lustre effect, as returned by a Gleam `update` function. */
export interface Effect<M = unknown> {
  readonly synchronous: List<unknown>;
  readonly __message?: M;
}

/** Runs an effect from a caller-owned update. Paint effects run after the next frame. */
export function runEffect<M>(
  effect: Effect<M>,
  dispatch: (message: M) => void,
  root: HTMLElement,
): void;
