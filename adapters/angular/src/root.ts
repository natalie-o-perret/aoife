import { Directive, computed, effect, input, signal } from "@angular/core";
import { observeTheme, type Appearance, type Theme } from "@meridian-ui/core";

@Directive({
  selector: "[meridianRoot]",
  standalone: true,
  host: {
    class: "meridian-ui",
    "[attr.data-theme]": "resolvedTheme()",
    "[attr.data-style]": "appearance()",
  },
})
export class Root {
  readonly theme = input<Theme>("light");
  readonly appearance = input<Appearance>("rounded");
  private readonly systemTheme = signal<"light" | "dark">("light");
  protected readonly resolvedTheme = computed(() => {
    const theme = this.theme();
    return theme === "system" ? this.systemTheme() : theme;
  });

  constructor() {
    effect((onCleanup) => {
      if (this.theme() === "system") {
        onCleanup(observeTheme((theme) => this.systemTheme.set(theme)));
      }
    });
  }
}
