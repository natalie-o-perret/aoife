export interface CodeEditorOptions {
  value: string;
  label?: string;
  language?: string;
  readOnly?: boolean;
  disabled?: boolean;
  lineNumbers?: boolean;
  wordWrap?: boolean;
  minimap?: boolean;
  onChange?: (value: string) => void;
  onBlur?: () => void;
}
export interface CodeEditor {
  ready: Promise<void>;
  update(options: Partial<CodeEditorOptions>): void;
  dispose(): void;
}
export function mountCodeEditor(
  host: HTMLElement,
  options: CodeEditorOptions,
): CodeEditor;
