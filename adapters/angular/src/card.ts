import { Directive } from "@angular/core";

@Directive({
  selector: "section[meridianCard]",
  standalone: true,
  host: { class: "panel meridian-card" },
})
export class Card {}
