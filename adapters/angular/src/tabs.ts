import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  ElementRef,
  TemplateRef,
  computed,
  inject,
  input,
  output,
} from "@angular/core";
import {
  focusTab,
  nextTab,
  panelId,
  selectedTab,
  tabId,
  type TabValue,
} from "@meridian-ui/core";
import { Button } from "./button.js";

export interface TabItem extends TabValue {
  label: string;
  content: TemplateRef<unknown>;
}

@Component({
  selector: "meridian-tabs",
  standalone: true,
  imports: [Button, NgTemplateOutlet],
  templateUrl: "./tabs.html",
  host: {
    class: "meridian-tabs",
    "[attr.id]": "id()",
    "[attr.data-orientation]": "orientation()",
  },
})
export class Tabs {
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly items = input.required<readonly TabItem[]>();
  readonly orientation = input<"horizontal" | "vertical">("horizontal");
  readonly valueChange = output<string>();
  protected readonly active = computed(() =>
    selectedTab(this.items(), this.value()),
  );
  protected readonly tabId = tabId;
  protected readonly panelId = panelId;
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  protected navigate(event: KeyboardEvent): void {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const root = this.element.nativeElement;
    const direction =
      root.ownerDocument.defaultView?.getComputedStyle(root).direction;
    const next = nextTab(
      this.items(),
      this.active(),
      event.key,
      this.orientation(),
      direction === "rtl" ? "rtl" : "ltr",
    );
    if (next === null) return;
    event.preventDefault();
    this.valueChange.emit(next);
    focusTab(root, this.id(), next);
  }
}
