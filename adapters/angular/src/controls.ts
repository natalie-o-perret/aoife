import {
  afterEveryRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
} from "@angular/core";
import { mountSelect } from "@aoife/core/select";

@Directive({
  selector: "input[aoifeInput]",
  standalone: true,
  host: { class: "input" },
})
export class Input {}

@Directive({
  selector: "textarea[aoifeTextarea]",
  standalone: true,
  host: { class: "input aoife-textarea" },
})
export class Textarea {}

@Directive({
  selector: "select[aoifeSelect]",
  standalone: true,
  host: { class: "input" },
})
export class Select {
  constructor() {
    const element = inject<ElementRef<HTMLSelectElement>>(ElementRef);
    let mounted: ReturnType<typeof mountSelect> | undefined;
    afterEveryRender(() => {
      mounted ??= mountSelect(element.nativeElement);
      mounted.update();
    });
    inject(DestroyRef).onDestroy(() => mounted?.dispose());
  }
}
