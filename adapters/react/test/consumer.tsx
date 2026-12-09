import { createRef } from "react";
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
  CodeEditor,
  type TabItem,
  type Theme,
} from "@meridian-ui/react";

const theme: Theme = "system";
const items: TabItem[] = [
  { value: "a", label: <strong>A</strong>, panel: <p>A</p> },
];

export const consumer = (
  <Root ref={createRef<HTMLDivElement>()} theme={theme} dir="rtl">
    <CodeEditor
      value="const count = 1;"
      language="typescript"
      label="Code"
      onChange={(value) => value.toUpperCase()}
    />
    <Card ref={createRef<HTMLElement>()} aria-label="Card">
      <Button
        ref={createRef<HTMLButtonElement>()}
        type="submit"
        form="form"
        variant="primary"
      >
        Save
      </Button>
      <Input
        ref={createRef<HTMLInputElement>()}
        name="name"
        required
        onChange={(e) => e.currentTarget.value}
      />
      <Textarea
        ref={createRef<HTMLTextAreaElement>()}
        defaultValue="Note"
        rows={2}
      />
      <Select
        ref={createRef<HTMLSelectElement>()}
        multiple
        defaultValue={["a"]}
      >
        <option value="a">A</option>
      </Select>
      <Badge ref={createRef<HTMLSpanElement>()} tone="success">
        Ready
      </Badge>
      <Message ref={createRef<HTMLDivElement>()} role="alert">
        Notice
      </Message>
      <Dialog
        ref={createRef<HTMLDialogElement>()}
        id="dialog"
        title="Dialog"
        open={false}
        onOpenChange={(open: boolean) => open}
        onCancel={(event) => event.preventDefault()}
      />
      <Tabs
        ref={createRef<HTMLDivElement>()}
        id="tabs"
        label="Tabs"
        value="a"
        items={items}
        onValueChange={(value: string) => value}
        orientation="vertical"
      />
    </Card>
  </Root>
);
