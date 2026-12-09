import { useState } from "react";
import { Button, Dialog } from "@meridian-ui/react";
import { capture, record } from "./dom-refs.js";

export function DialogFixture() {
  const [open, setOpen] = useState(false);
  const [accept, setAccept] = useState(true);
  const [cancelable, setCancelable] = useState(true);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={accept}
          onChange={(event) => setAccept(event.currentTarget.checked)}
        />
        Accept close
      </label>
      <label>
        <input
          type="checkbox"
          checked={cancelable}
          onChange={(event) => setCancelable(event.currentTarget.checked)}
        />
        Allow Escape
      </label>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog
        ref={capture("dialog")}
        id="dialog"
        title="Example dialog"
        open={open}
        onOpenChange={(next) => {
          record(`intent:${next}`);
          if (accept) setOpen(next);
        }}
        onCancel={(event) => {
          record("cancel");
          if (!cancelable) event.preventDefault();
        }}
        onClose={() => record("close")}
      >
        <Button>Confirm</Button>
        <form method="dialog">
          <Button type="submit">Native close</Button>
        </form>
      </Dialog>
    </>
  );
}
