import {
  Component,
  ElementRef,
  InjectionToken,
  inject,
  signal,
} from "@angular/core";
import { runEffect } from "@aoife/core/view";
import { View } from "@aoife/angular";
import type { Example } from "../example";

export const EXAMPLE = new InjectionToken<Example>("Aoife catalogue example");

// Angular owns the model. Aoife owns the DOM inside <aoife-view>.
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
