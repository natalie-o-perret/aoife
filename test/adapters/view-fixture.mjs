import { mountView } from "@meridian-ui/core/view";
import { list, node, text, properties } from "@meridian-ui/core/data";
import { primary } from "@meridian-ui/core/components/button";
import * as keyed from "@meridian-ui/core/runtime/lustre/lustre/element/keyed.mjs";
import * as event from "@meridian-ui/core/runtime/lustre/lustre/event.mjs";

window.meridian = {
  mountView,
  list,
  node,
  text,
  properties,
  primary,
  keyed,
  event,
};
