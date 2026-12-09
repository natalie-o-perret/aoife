import { Directive, input } from "@angular/core";

@Directive({
  selector: "button[meridianButton]",
  standalone: true,
  host: {
    class: "button",
    "[attr.type]": "type()",
    "[class.primary-button]": "variant() === 'primary'",
    "[class.text-button]": "variant() === 'text'",
    "[class.icon-button]": "variant() === 'icon'",
  },
})
export class Button {
  readonly type = input<"button" | "submit" | "reset">("button");
  readonly variant = input<"default" | "primary" | "text" | "icon">("default");
}
