import { useState } from "react";
import { Button, Dialog, Tabs } from "@meridian-ui/react";

const items = [
  { value: "first", label: "First", panel: <p>First panel</p> },
  {
    value: "disabled",
    label: "Disabled",
    disabled: true,
    panel: <p>Disabled panel</p>,
  },
  { value: "second", label: "Second", panel: <p>Second panel</p> },
];

export function Widgets() {
  const [value, setValue] = useState("first");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Tabs
        id="example-tabs"
        label="Example tabs"
        items={items}
        value={value}
        onValueChange={setValue}
      />
      <Button
        onClick={(event) => {
          event.currentTarget.focus();
          setOpen(true);
        }}
      >
        Open dialog
      </Button>
      <Dialog
        id="example-dialog"
        title="Example dialog"
        open={open}
        onOpenChange={setOpen}
      >
        <Button variant="primary" onClick={() => setOpen(false)}>
          Confirm
        </Button>
      </Dialog>
    </>
  );
}
