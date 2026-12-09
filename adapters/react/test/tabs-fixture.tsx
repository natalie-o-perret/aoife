import { useState } from "react";
import { Tabs } from "@meridian-ui/react";
import { capture, record } from "./dom-refs.js";

const items = [
  {
    value: "a b",
    label: <strong>First</strong>,
    panel: <input aria-label="Retained panel input" />,
  },
  {
    value: "disabled",
    label: "Disabled",
    disabled: true,
    panel: "Disabled panel",
  },
  { value: "second", label: "Second", panel: "Second panel" },
];

export function TabsFixture() {
  const [value, setValue] = useState("missing");
  const [accept, setAccept] = useState(true);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={accept}
          onChange={(event) => setAccept(event.currentTarget.checked)}
        />
        Accept tab
      </label>
      <Tabs
        ref={capture("tabs")}
        id="tabs"
        label="Example tabs"
        items={items}
        value={value}
        onValueChange={(next) => {
          record(`tab:${next}`);
          if (accept) setValue(next);
        }}
        onKeyDown={() => record("keydown")}
      />
      <Tabs
        id="vertical"
        label="Vertical tabs"
        orientation="vertical"
        items={items}
        value={value}
        onValueChange={setValue}
      />
      <Tabs
        id="empty"
        label="Empty tabs"
        items={[]}
        value=""
        onValueChange={setValue}
      />
    </>
  );
}
