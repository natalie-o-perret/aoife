import { Directive, input } from "@angular/core";
import type { Tone } from "@aoife/core";

@Directive({
  selector: "[aoifeBadge]",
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
  selector: "[aoifeMessage]",
  standalone: true,
  host: {
    class: "aoife-message",
    "[attr.role]": "role()",
    "[class.aoife-message-info]": "tone() === 'info'",
    "[class.aoife-message-success]": "tone() === 'success'",
    "[class.aoife-message-warning]": "tone() === 'warning'",
    "[class.aoife-message-danger]": "tone() === 'danger'",
  },
})
export class Message {
  readonly tone = input<Tone>("info");
  readonly role = input<string | null>("status");
}
