import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import {
  classes,
  observeTheme,
  type Appearance,
  type Theme,
} from "@aoife/core";
import { mountScrollbars } from "@aoife/core/scrollbars";

export interface RootProps extends ComponentPropsWithoutRef<"div"> {
  theme?: Theme;
  appearance?: Appearance;
}

export const Root = forwardRef<HTMLDivElement, RootProps>(function Root(
  { theme = "light", appearance = "rounded", className, ...props },
  ref,
) {
  const [systemTheme, setSystemTheme] = useState<"light" | "dark">("light");
  const element = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => element.current!, []);
  useEffect(() => {
    const scrollbars = mountScrollbars(element.current!);
    return () => scrollbars.dispose();
  }, []);
  useEffect(() => {
    if (theme === "system") return observeTheme(setSystemTheme);
  }, [theme]);
  return (
    <div
      {...props}
      ref={element}
      className={classes("aoife", className)}
      data-theme={theme === "system" ? systemTheme : theme}
      data-style={appearance}
    />
  );
});
