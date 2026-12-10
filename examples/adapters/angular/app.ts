import { Component, signal } from "@angular/core";
import { Button, Root } from "@aoife/angular";
import { Widgets } from "./widgets";

@Component({
  selector: "aoife-example",
  standalone: true,
  imports: [Button, Root, Widgets],
  template: `
    <main aoifeRoot class="example" [theme]="theme()" appearance="rounded">
      <h1>Aoife Angular</h1>
      <button
        aoifeButton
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
