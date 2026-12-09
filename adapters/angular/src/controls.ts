import { Directive } from "@angular/core";

@Directive({
  selector: "input[meridianInput]",
  standalone: true,
  host: { class: "input" },
})
export class Input {}

@Directive({
  selector: "textarea[meridianTextarea]",
  standalone: true,
  host: { class: "input meridian-textarea" },
})
export class Textarea {}

@Directive({
  selector: "select[meridianSelect]",
  standalone: true,
  host: { class: "input" },
})
export class Select {}
