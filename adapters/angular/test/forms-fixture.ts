import { Component } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { Button, Input, Select, Textarea } from "@meridian-ui/angular";

@Component({
  selector: "bound-controls",
  standalone: true,
  imports: [ReactiveFormsModule, Button, Input, Select, Textarea],
  template: `
    <form id="bound-form" [formGroup]="form">
      <label
        >Bound name
        <input meridianInput name="name" formControlName="name" required
      /></label>
      <label
        >Bound notes
        <textarea
          meridianTextarea
          name="notes"
          formControlName="notes"
        ></textarea>
      </label>
      <label
        >Bound choice
        <select meridianSelect name="choice" formControlName="choice">
          <option value="one">One</option>
          <option value="two">Two</option>
        </select></label
      >
      <output aria-label="Bound model"
        >{{ form.value.name }}|{{ form.value.notes }}|{{
          form.value.choice
        }}</output
      >
      <button
        meridianButton
        (click)="
          form.setValue({ name: 'Model', notes: 'Updated', choice: 'one' })
        "
      >
        Set bound model
      </button>
      <button meridianButton (click)="form.controls.name.disable()">
        Disable bound name
      </button>
    </form>
  `,
})
export class FormsFixture {
  readonly form = new FormGroup({
    name: new FormControl("Initial", { nonNullable: true }),
    notes: new FormControl("", { nonNullable: true }),
    choice: new FormControl("one", { nonNullable: true }),
  });
}
