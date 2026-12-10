import { Directive } from "@angular/core";

@Directive({
  selector: "input[aoifeInput]",
  standalone: true,
  host: { class: "input" },
})
export class Input {}

@Directive({
  selector: "textarea[aoifeTextarea]",
  standalone: true,
  host: { class: "input aoife-textarea" },
})
export class Textarea {}

@Directive({
  selector: "select[aoifeSelect]",
  standalone: true,
  host: { class: "input" },
})
export class Select {}
