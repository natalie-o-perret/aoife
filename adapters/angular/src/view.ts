import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  inject,
  input,
  output,
} from "@angular/core";
import { mountView, type View as MountedView } from "@aoife/core/view";
import type { Tree } from "@aoife/core/data";

@Component({
  selector: "aoife-view",
  standalone: true,
  template: "",
})
export class View {
  readonly tree = input.required<Tree<unknown>>();
  readonly message = output<unknown>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private mounted?: MountedView<unknown>;

  constructor() {
    afterRenderEffect(() => {
      const tree = this.tree();
      if (this.mounted) this.mounted.update(tree);
      else
        this.mounted = mountView(this.host.nativeElement, tree, (message) =>
          this.message.emit(message),
        );
    });
    inject(DestroyRef).onDestroy(() => this.mounted?.dispose());
  }
}
