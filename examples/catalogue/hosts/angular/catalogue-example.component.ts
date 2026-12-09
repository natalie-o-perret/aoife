import {
  Component,
  ElementRef,
  InjectionToken,
  inject,
  signal,
} from "@angular/core";
import { runEffect } from "@meridian-ui/core/view";
import { View } from "@meridian-ui/angular";
import type { Example } from "../example";

export const EXAMPLE = new InjectionToken<Example>(
  "Meridian catalogue example",
);

// Angular owns the model. Meridian owns the DOM inside <meridian-view>.
@Component({
  selector: "catalogue-example",
  imports: [View],
  templateUrl: "./catalogue-example.component.html",
})
export class CatalogueExample {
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
}
