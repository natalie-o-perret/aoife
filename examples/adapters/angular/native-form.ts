import { Component, signal } from "@angular/core";
import { Button, Card, Input, Select, Textarea } from "@aoife/angular";

@Component({
  selector: "example-native-form",
  standalone: true,
  imports: [Button, Card, Input, Select, Textarea],
  template: `
    <section aoifeCard aria-label="Native controls">
      <form>
        <label>Name <input aoifeInput name="name" required /></label>
        <label>
          Choice
          <select aoifeSelect name="choice">
            <option value="first">First choice</option>
            <option value="second">Second choice</option>
          </select>
        </label>
        <label>
          Notes <textarea aoifeTextarea name="notes" rows="3"></textarea>
        </label>
        <button aoifeButton variant="primary" (click)="count.set(count() + 1)">
          Increment
        </button>
        <output aria-label="Count">{{ count() }}</output>
      </form>
    </section>
  `,
  styles: `
    form {
      display: grid;
      gap: 1rem;
    }
    section {
      padding: 1rem;
    }
    button {
      justify-self: start;
    }
  `,
})
export class NativeForm {
  readonly count = signal(0);
}
