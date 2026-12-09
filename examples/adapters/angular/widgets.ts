import { Component, signal } from "@angular/core";
import { Badge, Button, Dialog, Message, Tabs } from "@meridian-ui/angular";
import { NativeForm } from "./native-form";

@Component({
  selector: "example-widgets",
  standalone: true,
  imports: [Badge, Button, Dialog, Message, Tabs, NativeForm],
  template: `
    <example-native-form />
    <p meridianMessage>Angular owns this content and state.</p>
    <span meridianBadge tone="success">Ready</span>
    <meridian-tabs
      id="example-tabs"
      label="Example tabs"
      [value]="value()"
      (valueChange)="value.set($event)"
      [items]="[
        { value: 'first', label: 'First', content: first },
        {
          value: 'disabled',
          label: 'Disabled',
          disabled: true,
          content: disabled,
        },
        { value: 'second', label: 'Second', content: second },
      ]"
    >
      <ng-template #first>First panel</ng-template>
      <ng-template #disabled>Disabled panel</ng-template>
      <ng-template #second>Second panel</ng-template>
    </meridian-tabs>
    <button meridianButton (click)="open.set(true)">Open dialog</button>
    <dialog
      meridianDialog
      id="example-dialog"
      title="Example dialog"
      [open]="open()"
      (openChange)="open.set($event)"
    >
      <button meridianButton (click)="open.set(false)">Confirm</button>
    </dialog>
  `,
  styles: `
    :host {
      display: grid;
      gap: 1rem;
      min-width: 0;
    }
    button {
      justify-self: start;
    }
  `,
})
export class Widgets {
  readonly value = signal("first");
  readonly open = signal(false);
}
