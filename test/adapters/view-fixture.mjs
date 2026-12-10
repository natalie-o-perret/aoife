import { mountView } from "@aoife/core/view";
import { list, node, text, properties } from "@aoife/core/data";
import { primary } from "@aoife/core/components/button";
import * as keyed from "@aoife/core/runtime/lustre/lustre/element/keyed.mjs";
import * as event from "@aoife/core/runtime/lustre/lustre/event.mjs";

window.aoife = {
  mountView,
  list,
  node,
  text,
  properties,
  primary,
  keyed,
  event,
};
