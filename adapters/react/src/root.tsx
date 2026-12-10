import {
  forwardRef,
  useEffect,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import {
  classes,
  observeTheme,
  type Appearance,
  type Theme,
} from "@aoife/core";

export interface RootProps extends ComponentPropsWithoutRef<"div"> {
  theme?: Theme;
  appearance?: Appearance;
}

export const Root = forwardRef<HTMLDivElement, RootProps>(function Root(
  { theme = "light", appearance = "rounded", className, ...props },
  ref,
) {
  const [systemTheme, setSystemTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    if (theme === "system") return observeTheme(setSystemTheme);
  }, [theme]);
  return (
    <div
      {...props}
      ref={ref}
      className={classes("aoife", className)}
      data-theme={theme === "system" ? systemTheme : theme}
      data-style={appearance}
    />
  );
});
