import { Input, Select, Textarea } from "@meridian-ui/react";

export function Fields() {
  return (
    <form
      aria-label="Example form"
      onSubmit={(event) => event.preventDefault()}
    >
      <label htmlFor="example-name">Name</label>
      <Input id="example-name" name="name" required autoComplete="name" />
      <label htmlFor="example-choice">Choice</label>
      <Select id="example-choice" name="choice" defaultValue="first">
        <option value="first">First choice</option>
        <option value="second">Second choice</option>
      </Select>
      <label htmlFor="example-notes">Notes</label>
      <Textarea id="example-notes" name="notes" rows={3} />
    </form>
  );
}
