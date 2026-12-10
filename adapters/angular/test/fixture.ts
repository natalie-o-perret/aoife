import "@angular/compiler";
import {
  Component,
  provideZonelessChangeDetection,
  signal,
} from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { Button, Dialog, Message, Root } from "@aoife/angular";
import { ControlledTabs } from "./controlled-tabs";
import { FormsFixture } from "./forms-fixture";

@Component({
  selector: "angular-test",
  standalone: true,
  imports: [Button, Dialog, Message, Root, ControlledTabs, FormsFixture],
  template: `
    <main>
      <button aoifeButton (click)="show.set(!show())">Toggle fixture</button>
      <button aoifeButton (click)="system.set(!system())">Toggle system</button>
      <button aoifeButton (click)="open.set(true)">Open controlled</button>
      <output aria-label="Close intents">{{ intents() }}</output>
      @if (show()) {
        <div
          aoifeRoot
          [theme]="system() ? 'system' : 'light'"
          appearance="fantasy"
        >
          <p aoifeMessage tone="danger" role="alert">Caller alert</p>
          <button aoifeButton type="submit" variant="icon">Submit</button>
          <button aoifeButton type="reset" variant="text">Reset</button>
          <button aoifeButton disabled>Unavailable</button>
          <dialog
            aoifeDialog
            id="controlled-dialog"
            title="Controlled dialog"
            [open]="open()"
            (openChange)="changed($event)"
          >
            <button aoifeButton (click)="accept.set(true)">
              Accept dialog
            </button>
            <form method="dialog">
              <button aoifeButton type="submit">Native close</button>
            </form>
          </dialog>
          <controlled-tabs />
          <bound-controls />
        </div>
      }
    </main>
  `,
})
class Fixture {
  readonly show = signal(true);
  readonly system = signal(true);
  readonly accept = signal(false);
  readonly open = signal(false);
  readonly intents = signal(0);

  changed(value: boolean): void {
    this.intents.update((count) => count + 1);
    if (this.accept()) this.open.set(value);
  }
}

bootstrapApplication(Fixture, {
  providers: [provideZonelessChangeDetection()],
}).catch(console.error);
