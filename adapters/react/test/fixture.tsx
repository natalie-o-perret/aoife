import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { Root } from "@meridian-ui/react";
import { capture } from "./dom-refs.js";
import { NativeFixture } from "./native-fixture.js";
import { DialogFixture } from "./dialog-fixture.js";
import { TabsFixture } from "./tabs-fixture.js";

function Fixture() {
  const [mounted, setMounted] = useState(true);
  return (
    <>
      <button onClick={() => setMounted(!mounted)}>Toggle root</button>
      {mounted && (
        <Root theme="system" ref={capture("root")}>
          <NativeFixture />
          <DialogFixture />
          <TabsFixture />
        </Root>
      )}
    </>
  );
}

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <Fixture />
  </StrictMode>,
);
