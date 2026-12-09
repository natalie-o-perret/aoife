import "@angular/compiler";
import {
  Component,
  ElementRef,
  InjectionToken,
  inject,
  provideZonelessChangeDetection,
  signal,
} from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { runEffect } from "@meridian-ui/core/view";
import { View } from "@meridian-ui/angular";
import type { Example } from "./example";

const EXAMPLE = new InjectionToken<Example>("Meridian catalogue example");

// Angular owns the model. Meridian owns the DOM inside <meridian-view>.
const CatalogueExample = Component({
  selector: "catalogue-example",
  standalone: true,
  imports: [View],
  template: '<meridian-view [tree]="tree()" (message)="dispatch($event)" />',
})(
  class {
    private readonly example = inject(EXAMPLE);
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private model = this.example.initial;
    readonly tree = signal(this.example.view(this.model));
    readonly dispatch = (message: unknown) => {
      const [next, effect] = this.example.update(this.model, message);
      this.model = next;
      this.tree.set(this.example.view(next));
      runEffect(effect, this.dispatch, this.host.nativeElement);
    };
  },
);

export async function start(host: HTMLElement, example: Example) {
  host.append(host.ownerDocument.createElement("catalogue-example"));
  const app = await bootstrapApplication(CatalogueExample, {
    providers: [
      provideZonelessChangeDetection(),
      { provide: EXAMPLE, useValue: example },
    ],
  });
  return () => app.destroy();
}
