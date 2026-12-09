import { Directive, input } from "@angular/core";
import type { Tone } from "@meridian-ui/core";

@Directive({
  selector: "[meridianBadge]",
  standalone: true,
  host: {
    class: "badge",
    "[class.badge-success]": "tone() === 'success'",
    "[class.badge-warning]": "tone() === 'warning'",
    "[class.badge-danger]": "tone() === 'danger'",
    "[class.badge-accent]": "tone() === 'accent'",
  },
})
export class Badge {
  readonly tone = input<"success" | "warning" | "danger" | "accent">("accent");
}

@Directive({
  selector: "[meridianMessage]",
  standalone: true,
  host: {
    class: "meridian-message",
    "[attr.role]": "role()",
    "[class.meridian-message-info]": "tone() === 'info'",
    "[class.meridian-message-success]": "tone() === 'success'",
    "[class.meridian-message-warning]": "tone() === 'warning'",
    "[class.meridian-message-danger]": "tone() === 'danger'",
  },
})
export class Message {
  readonly tone = input<Tone>("info");
  readonly role = input<string | null>("status");
}
