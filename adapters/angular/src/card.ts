import { Directive } from "@angular/core";

@Directive({
  selector: "section[aoifeCard]",
  standalone: true,
  host: { class: "panel aoife-card" },
})
export class Card {}
