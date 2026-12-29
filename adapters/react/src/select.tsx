import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentPropsWithoutRef,
} from "react";
import { classes } from "@aoife/core";
import { mountSelect } from "@aoife/core/select";

export type SelectProps = ComponentPropsWithoutRef<"select">;

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ className, ...props }, ref) {
    const element = useRef<HTMLSelectElement>(null);
    const mounted = useRef<ReturnType<typeof mountSelect>>();
    useImperativeHandle(ref, () => element.current!, []);
    useEffect(() => {
      mounted.current = mountSelect(element.current!);
      return () => {
        mounted.current?.dispose();
        mounted.current = undefined;
      };
    }, []);
    useEffect(() => mounted.current?.update());
    return (
      <select
        {...props}
        ref={element}
        className={classes("input", className)}
      />
    );
  },
);
