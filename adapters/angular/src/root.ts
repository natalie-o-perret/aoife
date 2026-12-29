import {
  Directive,
  computed,
  effect,
  input,
  signal,
  afterNextRender,
  DestroyRef,
  ElementRef,
  inject,
} from "@angular/core";
import { observeTheme, type Appearance, type Theme } from "@aoife/core";
import { mountScrollbars } from "@aoife/core/scrollbars";

@Directive({
  selector: "[aoifeRoot]",
  standalone: true,
  host: {
    class: "aoife",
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
    const element = inject<ElementRef<HTMLElement>>(ElementRef);
    let scrollbars: ReturnType<typeof mountScrollbars> | undefined;
    afterNextRender(() => {
      scrollbars = mountScrollbars(element.nativeElement);
    });
    inject(DestroyRef).onDestroy(() => scrollbars?.dispose());
    effect((onCleanup) => {
      if (this.theme() === "system") {
        onCleanup(observeTheme((theme) => this.systemTheme.set(theme)));
      }
    });
  }
}
