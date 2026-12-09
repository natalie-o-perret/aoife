import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { Badge, Button, Card, Message, Root } from "@meridian-ui/react";
import { Fields } from "./fields.js";
import { Widgets } from "./widgets.js";

export function Example() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [count, setCount] = useState(0);
  const [showWidgets, setShowWidgets] = useState(true);
  return (
    <Root theme={theme} style={{ minHeight: "100vh", padding: "1rem" }}>
      <Card style={{ maxWidth: "42rem", margin: "auto" }}>
        <h1>Meridian React</h1>
        <Button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
          Toggle theme
        </Button>
        <Fields />
        <Button variant="primary" onClick={() => setCount(count + 1)}>
          Increment
        </Button>
        <output aria-label="Count">{count}</output>
        <Message>Framework-owned state, shared Meridian styles.</Message>
        <Badge tone="success">Ready</Badge>
        <label>
          <input
            type="checkbox"
            checked={showWidgets}
            onChange={(event) => setShowWidgets(event.currentTarget.checked)}
          />
          Show widgets
        </label>
        {showWidgets && <Widgets />}
      </Card>
    </Root>
  );
}

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <Example />
  </StrictMode>,
);
