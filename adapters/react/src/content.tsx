import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { classes, type Tone } from "@meridian-ui/core";

export type CardProps = ComponentPropsWithoutRef<"section">;
export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  tone?: "success" | "warning" | "danger" | "accent";
}
export interface MessageProps extends ComponentPropsWithoutRef<"div"> {
  tone?: Tone;
}

export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { className, ...props },
  ref,
) {
  return (
    <section
      {...props}
      ref={ref}
      className={classes("panel meridian-card", className)}
    />
  );
});

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = "accent", className, ...props },
  ref,
) {
  return (
    <span
      {...props}
      ref={ref}
      className={classes(`badge badge-${tone}`, className)}
    />
  );
});

export const Message = forwardRef<HTMLDivElement, MessageProps>(
  function Message(
    { tone = "info", role = "status", className, ...props },
    ref,
  ) {
    return (
      <div
        {...props}
        ref={ref}
        role={role}
        className={classes(
          `meridian-message meridian-message-${tone}`,
          className,
        )}
      />
    );
  },
);
