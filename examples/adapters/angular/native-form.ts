import { Component, signal } from "@angular/core";
import { Button, Card, Input, Select, Textarea } from "@meridian-ui/angular";

@Component({
  selector: "example-native-form",
  standalone: true,
  imports: [Button, Card, Input, Select, Textarea],
  template: `
    <section meridianCard aria-label="Native controls">
      <form>
        <label>Name <input meridianInput name="name" required /></label>
        <label>
          Choice
          <select meridianSelect name="choice">
            <option value="first">First choice</option>
            <option value="second">Second choice</option>
          </select>
        </label>
        <label>
          Notes <textarea meridianTextarea name="notes" rows="3"></textarea>
        </label>
        <button
          meridianButton
          variant="primary"
          (click)="count.set(count() + 1)"
        >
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
