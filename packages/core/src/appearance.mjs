import { watchSystemTheme } from "../../../src/aoife/theme_ffi.mjs";

export const classes = (base, extra) => [base, extra].filter(Boolean).join(" ");

export function observeTheme(onChange) {
  if (!globalThis.matchMedia) {
    onChange("light");
    return () => {};
  }
  return watchSystemTheme((dark) => onChange(dark ? "dark" : "light"));
}
