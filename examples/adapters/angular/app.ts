import { Component, signal } from "@angular/core";
import { Button, Root } from "@meridian-ui/angular";
import { Widgets } from "./widgets";

@Component({
  selector: "meridian-example",
  standalone: true,
  imports: [Button, Root, Widgets],
  template: `
    <main meridianRoot class="example" [theme]="theme()" appearance="rounded">
      <h1>Meridian Angular</h1>
      <button
        meridianButton
        (click)="theme.set(theme() === 'light' ? 'dark' : 'light')"
      >
        Toggle theme
      </button>
      <label>
        <input
          type="checkbox"
          [checked]="showWidgets()"
          (change)="showWidgets.set($any($event.target).checked)"
        />
        Show widgets
      </label>
      @if (showWidgets()) {
        <example-widgets />
      }
    </main>
  `,
  styles: `
    main {
      display: grid;
      gap: 1rem;
      padding: 1rem;
      min-height: 100vh;
      background: var(--bg);
    }
    button {
      justify-self: start;
    }
  `,
})
export class App {
  readonly theme = signal<"light" | "dark">("light");
  readonly showWidgets = signal(true);
}
