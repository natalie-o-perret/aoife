import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  forwardRef,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from "@angular/forms";
import {
  mountCodeEditor,
  type CodeEditor as Editor,
} from "@meridian-ui/core/code-editor";

@Component({
  selector: "meridian-code-editor",
  standalone: true,
  template:
    '<div #surface></div><p class="meridian-code-editor-hint">Tab indents. Ctrl+M toggles Tab navigation (Ctrl+Shift+M on macOS).</p>',
  host: { class: "meridian-code-editor" },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CodeEditor),
      multi: true,
    },
  ],
})
export class CodeEditor implements ControlValueAccessor {
  readonly value = input("");
  readonly label = input("Code editor");
  readonly language = input("plaintext");
  readonly readOnly = input(false);
  readonly disabled = input(false);
  readonly lineNumbers = input(true);
  readonly wordWrap = input(false);
  readonly minimap = input(false);
  readonly valueChange = output<string>();
  private readonly formValue = signal<string | undefined>(undefined);
  private readonly formDisabled = signal(false);
  private editor?: Editor;
  private change: (value: string) => void = () => {};
  private touched: () => void = () => {};
  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    afterRenderEffect(() => {
      const options = {
        value: this.formValue() ?? this.value(),
        label: this.label(),
        language: this.language(),
        readOnly: this.readOnly(),
        disabled: this.disabled() || this.formDisabled(),
        lineNumbers: this.lineNumbers(),
        wordWrap: this.wordWrap(),
        minimap: this.minimap(),
      };
      if (this.editor) this.editor.update(options);
      else
        this.editor = mountCodeEditor(
          host.nativeElement.firstElementChild as HTMLElement,
          {
            ...options,
            onChange: (value) => {
              if (this.formValue() !== undefined) this.formValue.set(value);
              this.valueChange.emit(value);
              this.change(value);
            },
            onBlur: () => this.touched(),
          },
        );
    });
    inject(DestroyRef).onDestroy(() => this.editor?.dispose());
  }
  writeValue(value: string | null): void {
    this.formValue.set(value ?? "");
  }
  registerOnChange(fn: (value: string) => void): void {
    this.change = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.touched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }
}
