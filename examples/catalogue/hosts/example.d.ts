import type { Tree } from "@meridian-ui/core/data";
import type { Effect } from "@meridian-ui/core/view";

/** A compiled catalogue definition from `catalogue/<family>.example(id)`. */
export interface Example<Model = unknown, Message = unknown> {
  initial: Model;
  update(model: Model, message: Message): [Model, Effect<Message>];
  view(model: Model): Tree<Message>;
}
