import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { classes } from "@meridian-ui/core";

export type InputProps = ComponentPropsWithoutRef<"input">;
export type TextareaProps = ComponentPropsWithoutRef<"textarea">;
export type SelectProps = ComponentPropsWithoutRef<"select">;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, ...props },
  ref,
) {
  return <input {...props} ref={ref} className={classes("input", className)} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, ...props }, ref) {
    return (
      <textarea
        {...props}
        ref={ref}
        className={classes("input meridian-textarea", className)}
      />
    );
  },
);

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ className, ...props }, ref) {
    return (
      <select {...props} ref={ref} className={classes("input", className)} />
    );
  },
);
