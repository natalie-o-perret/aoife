import type { Tree } from "@aoife/core/data";
import type { Effect } from "@aoife/core/view";

/** A compiled catalogue definition from `catalogue/<family>.example(id)`. */
export interface Example<Model = unknown, Message = unknown> {
  initial: Model;
  update(model: Model, message: Message): [Model, Effect<Message>];
  view(model: Model): Tree<Message>;
}
