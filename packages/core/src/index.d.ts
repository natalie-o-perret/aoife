export type Theme = "light" | "dark" | "system";
export type Appearance = "rounded" | "square" | "playful" | "fantasy";
export type Tone = "info" | "success" | "warning" | "danger";
export interface TabValue {
  value: string;
  disabled?: boolean;
}
export function classes(base: string, extra?: string): string;
export function observeTheme(
  onChange: (theme: "light" | "dark") => void,
): () => void;
export function syncDialog(element: HTMLDialogElement, open: boolean): void;
export function selectedTab(items: readonly TabValue[], value: string): string;
export function nextTab(
  items: readonly TabValue[],
  value: string,
  key: string,
  orientation?: "horizontal" | "vertical",
  dir?: "ltr" | "rtl",
): string | null;
export function tabId(id: string, value: string): string;
export function panelId(id: string, value: string): string;
export function focusTab(root: HTMLElement, id: string, value: string): void;
export function readTheme(key: string): Theme;
export function saveTheme(key: string, theme: Theme): void;
export function systemDark(): boolean;
export function viewportBounds(view: Window): {
  left: number;
  top: number;
  right: number;
  bottom: number;
};
export function positionOverlay(
  popup: HTMLElement,
  anchor: HTMLElement,
  view: Window,
  keepAnchorVisible?: boolean,
): void;
export function watchViewport(
  view: Window,
  reposition: () => void,
  signal: AbortSignal,
): void;
