import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import { syncDialog } from "@meridian-ui/core";
import { Button } from "./button.js";

@Component({
  selector: "dialog[meridianDialog]",
  standalone: true,
  imports: [Button],
  host: {
    class: "meridian-dialog",
    style: "inset: 0; margin: auto",
    "[attr.id]": "id()",
    "[attr.aria-labelledby]": "id() + '-title'",
    "(cancel)": "requestClose($event)",
    "(close)": "closed()",
  },
  template: `
    <header class="meridian-dialog-header">
      <h2 [id]="id() + '-title'">{{ title() }}</h2>
      <button
        meridianButton
        variant="text"
        [attr.aria-label]="'Close ' + title()"
        (click)="requestClose()"
      >
        Close
      </button>
    </header>
    <div class="meridian-dialog-content"><ng-content /></div>
  `,
})
export class Dialog {
  readonly id = input.required<string>();
  readonly title = input.required<string>();
  readonly open = input(false, { transform: booleanAttribute });
  readonly openChange = output<boolean>();
  private readonly element = inject<ElementRef<HTMLDialogElement>>(ElementRef);
  private opener: HTMLElement | null = null;
  private readonly nativeCloseVersion = signal(0);

  constructor() {
    afterRenderEffect(() => {
      this.nativeCloseVersion();
      const dialog = this.element.nativeElement;
      if (this.open() && !dialog.open) {
        const active = dialog.ownerDocument.activeElement;
        this.opener = active instanceof HTMLElement ? active : null;
      }
      syncDialog(dialog, this.open());
    });
    inject(DestroyRef).onDestroy(() => {
      const dialog = this.element.nativeElement;
      const wasOpen = dialog.open;
      syncDialog(dialog, false);
      // Angular can detach the dialog before destruction, preventing native focus return.
      if (
        wasOpen &&
        dialog.ownerDocument.activeElement === dialog.ownerDocument.body
      ) {
        if (this.opener?.isConnected) this.opener.focus();
      }
    });
  }

  protected requestClose(event?: Event): void {
    event?.preventDefault();
    this.openChange.emit(false);
  }

  protected closed(): void {
    if (this.open()) {
      this.openChange.emit(false);
      // Restore controlled state even when the caller refuses a native close.
      this.nativeCloseVersion.update((version) => version + 1);
    }
  }
}
