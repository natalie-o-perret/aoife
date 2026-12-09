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
} from "@meridian-ui/react";
import * as Vue from "@meridian-ui/vue";
import * as Angular from "@meridian-ui/angular";
import { h } from "vue";
import type { Theme, TabValue } from "@meridian-ui/core";
import { list, node, properties, text } from "@meridian-ui/core/data";
import { primary } from "@meridian-ui/core/components/button";

const theme: Theme = "dark";
const items: TabValue[] = [];
const tree = node<number>("section", { className: "meridian-ui" }, [
  primary<number>(properties({ onClick: () => 1 }), list([text("Count")])),
]);
const view = (
  <Root theme={theme}>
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
void [view, vue, Angular, items];
