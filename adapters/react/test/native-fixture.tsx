import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Input,
  Message,
  Select,
  Textarea,
} from "@meridian-ui/react";
import { capture, record } from "./dom-refs.js";

export function NativeFixture() {
  const [name, setName] = useState("");
  return (
    <Card ref={capture("card")} className="caller-card">
      <form
        id="form"
        aria-label="Native form"
        onSubmit={(event) => {
          event.preventDefault();
          record("submit");
        }}
      >
        <label>
          Name
          <Input
            ref={capture("input")}
            name="name"
            required
            value={name}
            onChange={(event) => setName(event.currentTarget.value)}
          />
        </label>
        <label htmlFor="notes">Notes</label>
        <Textarea
          id="notes"
          ref={capture("textarea")}
          name="notes"
          defaultValue="Note"
        />
        <label htmlFor="choice">Choice</label>
        <Select
          id="choice"
          ref={capture("select")}
          name="choice"
          defaultValue="a"
        >
          <option value="a">A</option>
          <option value="b">B</option>
        </Select>
        <Button ref={capture("button")} onClick={() => record("click")}>
          Default button
        </Button>
        <Button type="submit">Submit</Button>
        <Button disabled onClick={() => record("disabled")}>
          Disabled button
        </Button>
      </form>
      <output aria-label="Name value">{name}</output>
      <Badge ref={capture("badge")} tone="success">
        Ready
      </Badge>
      <Message ref={capture("message")} role="alert">
        Notice
      </Message>
    </Card>
  );
}
