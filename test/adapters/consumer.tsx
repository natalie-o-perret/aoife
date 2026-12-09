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
} from "@meridian-ui/react";
import * as Vue from "@meridian-ui/vue";
import * as Angular from "@meridian-ui/angular";
import { h } from "vue";
import type { Theme, TabValue } from "@meridian-ui/core";

const theme: Theme = "dark";
const items: TabValue[] = [];
const view = (
  <Root theme={theme}>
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
