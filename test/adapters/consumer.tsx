import {
  Root,
  Button,
  Input,
  Textarea,
  Select,
  Card,
  Badge,
  Message,
  Dialog,
  Tabs,
  View,
  CodeEditor,
} from "@meridian-ui/react";
import * as Vue from "@meridian-ui/vue";
import * as Angular from "@meridian-ui/angular";
import { h } from "vue";
import type { Theme, TabValue } from "@meridian-ui/core";
import { list, node, properties, text } from "@meridian-ui/core/data";
import { primary } from "@meridian-ui/core/components/button";
import {
  File,
  Folder,
  default_icon,
  view_with_icons,
} from "@meridian-ui/core/components/file_tree";
import { Model } from "@meridian-ui/core/components/tree";
import { Single } from "@meridian-ui/core/components/selection";

const theme: Theme = "dark";
const items: TabValue[] = [];
const files = view_with_icons(
  "Files",
  new Single(),
  new Model(list(["src"]), list([])),
  () => 1,
  list([]),
  list([
    new Folder("src", "src", false, list([new File("app", "app.cljs", false)])),
  ]),
  (entry, expanded) =>
    entry.id === "app" ? text(entry.name) : default_icon(entry, expanded),
);
const tree = node<number>("section", { className: "meridian-ui" }, [
  primary<number>(properties({ onClick: () => 1 }), list([text("Count")])),
]);
const view = (
  <Root theme={theme}>
    <CodeEditor value="draft" onChange={(value) => value.toUpperCase()} />
    <View tree={tree} onMessage={(message) => message.toFixed()} />
    <Card>
      <Button
        type="submit"
        disabled
        onClick={(event) => event.currentTarget.focus()}
      >
        Save
      </Button>
    </Card>
    <Input
      required
      name="name"
      onChange={(event) => event.currentTarget.value}
    />
    <Textarea name="notes" />
    <Select name="choice">
      <option value="one">One</option>
    </Select>
    <Badge>Ready</Badge>
    <Message role="alert">Notice</Message>
    <Dialog id="dialog" title="Dialog" open={false} onOpenChange={() => {}}>
      Content
    </Dialog>
    <Tabs
      id="tabs"
      label="Tabs"
      value="one"
      items={[]}
      onValueChange={() => {}}
    />
  </Root>
);
const vue = h(
  Vue.Root,
  { theme },
  { default: () => h(Vue.Button, { type: "submit" }) },
);
void [view, vue, Angular, items, files];
