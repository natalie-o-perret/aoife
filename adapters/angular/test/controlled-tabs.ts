import { Component, signal } from "@angular/core";
import { Button, Tabs } from "@meridian-ui/angular";

@Component({
  selector: "controlled-tabs",
  standalone: true,
  imports: [Button, Tabs],
  template: `
    <button meridianButton (click)="accept.set(!accept())">Accept tabs</button>
    <button meridianButton (click)="vertical.set(!vertical())">
      Vertical tabs
    </button>
    <output aria-label="Tab intents">{{ intents() }}</output>
    <meridian-tabs
      id="controlled-tabs"
      label="Controlled tabs"
      [orientation]="vertical() ? 'vertical' : 'horizontal'"
      [items]="[
        { value: 'a b', label: 'Alpha', content: alpha },
        {
          value: 'disabled',
          label: 'Disabled',
          disabled: true,
          content: alpha,
        },
        { value: 'two/x', label: 'Beta', content: beta },
      ]"
      [value]="value()"
      (valueChange)="changed($event)"
    >
      <ng-template #alpha>Alpha content</ng-template>
      <ng-template #beta>
        <label>Panel value <input /></label>
      </ng-template>
    </meridian-tabs>
  `,
})
export class ControlledTabs {
  readonly value = signal("missing");
  readonly accept = signal(false);
  readonly vertical = signal(false);
  readonly intents = signal(0);

  changed(value: string): void {
    this.intents.update((count) => count + 1);
    if (this.accept()) this.value.set(value);
  }
}
