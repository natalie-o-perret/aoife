export function mount(
  id: string,
  onSystemTheme: (dark: boolean) => void,
  onDesktop: () => void,
  onViewport?: (mobile: boolean) => void,
): () => void;
export function mountResponsive(
  id: string,
  onSystemTheme: (dark: boolean) => void,
  onViewport: (mobile: boolean) => void,
): () => void;
export function focusMenu(id: string): void;
export function focusNavigation(id: string): void;
export function isMobile(): boolean;
