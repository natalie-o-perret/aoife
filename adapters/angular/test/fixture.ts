import "@angular/compiler";
import {
  Component,
  provideZonelessChangeDetection,
  signal,
} from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { Button, Dialog, Message, Root } from "@meridian-ui/angular";
import { ControlledTabs } from "./controlled-tabs";
import { FormsFixture } from "./forms-fixture";

@Component({
  selector: "angular-test",
  standalone: true,
  imports: [Button, Dialog, Message, Root, ControlledTabs, FormsFixture],
  template: `
    <main>
      <button meridianButton (click)="show.set(!show())">Toggle fixture</button>
      <button meridianButton (click)="system.set(!system())">
        Toggle system
      </button>
      <button meridianButton (click)="open.set(true)">Open controlled</button>
      <output aria-label="Close intents">{{ intents() }}</output>
      @if (show()) {
        <div
          meridianRoot
          [theme]="system() ? 'system' : 'light'"
          appearance="fantasy"
        >
          <p meridianMessage tone="danger" role="alert">Caller alert</p>
          <button meridianButton type="submit" variant="icon">Submit</button>
          <button meridianButton type="reset" variant="text">Reset</button>
          <button meridianButton disabled>Unavailable</button>
          <dialog
            meridianDialog
            id="controlled-dialog"
            title="Controlled dialog"
            [open]="open()"
            (openChange)="changed($event)"
          >
            <button meridianButton (click)="accept.set(true)">
              Accept dialog
            </button>
            <form method="dialog">
              <button meridianButton type="submit">Native close</button>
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
