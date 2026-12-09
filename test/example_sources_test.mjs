import assert from "node:assert/strict";
import { test } from "node:test";
import { exampleSources } from "../scripts/example-sources.mjs";

// Shaped like Gleam's JavaScript output for a catalogue family module.
const compiled = `import { toList, listPrepend, Empty as $List$Empty } from "../gleam.mjs";
import * as $badge from "../../meridian_ui/meridian_ui/badge.mjs";
import * as $h from "../../lustre/lustre/element/html.mjs";
import * as $common from "./common.mjs";
export class Pick extends $CustomType {}
const $List$Empty$const = new $List$Empty();
function tone(model) {
  let $ = $common.property(model.props, "tone", "success");
  if ($ === "warning") {
    return $badge.Tone$Warning$const;
  } else if ($ === "danger") {
    return $badge.Tone$Danger$const;
  } else {
    return $badge.Tone$Success$const;
  }
}
export function tag_example(model) {
  let _block;
  let _pipe = $common.property(model.props, "text", "Active");
  _block = $h.text(_pipe + "!");
  let label = _block;
  return $badge.view(
    tone(model),
    listPrepend($h.text("a"), $List$Empty$const),
    toList([label, (() => { return new Pick(1); })()]),
    (var0) => { return new Pick(var0); },
  );
}`;

test("compiled examples become readable script and ClojureScript", async () => {
  const { script, clojure } = await exampleSources(
    compiled,
    "feedback",
    "tag_example",
  );
  assert.match(script, /import \{ list \} from "@meridian-ui\/core\/data";/);
  assert.match(
    script,
    /import \* as badge from "@meridian-ui\/core\/components\/badge";/,
  );
  assert.match(
    script,
    /import \{ Pick \} from ".*\/catalogue\/feedback\.mjs";/,
  );
  assert.match(script, /^function tone\(model\)/m);
  assert.match(script, /list\(\[h\.text\("a"\)\]\)/);
  assert.match(script, /\(var0\) => new Pick\(var0\)/);
  assert.doesNotMatch(script, /listPrepend|toList|\$List|\$common/);
  assert.match(clojure, /^\(ns app\.feedback$/m);
  assert.match(
    clojure,
    /\["@meridian-ui\/core\/components\/badge" :as badge\]/,
  );
  assert.match(clojure, /^\(defn- tone \[model\]$/m);
  assert.match(clojure, /\(cond$/m);
  assert.match(clojure, /:else badge\/Tone\$Success\$const/);
  assert.match(clojure, /\(str pipe "!"\)/);
  assert.match(clojure, /\(data\/list #js \[\(h\/text "a"\)\]\)/);
  assert.match(clojure, /\(fn \[var0\] \(Pick\. var0\)\)/);
  assert.equal(
    clojure.split("(").length,
    clojure.split(")").length,
    "balanced forms",
  );
});

test("unknown compiled syntax fails loudly", async () => {
  await assert.rejects(
    exampleSources(
      "export function loop_example(model) { while (true) {} }",
      "data",
      "loop_example",
    ),
    /Unsupported compiled statement/,
  );
});
