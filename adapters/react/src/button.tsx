import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { classes } from "@meridian-ui/core";

export interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: "default" | "primary" | "text" | "icon";
}

const variants = {
  default: "button",
  primary: "button primary-button",
  text: "button text-button",
  icon: "button icon-button",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant = "default", type = "button", className, ...props },
    ref,
  ) {
    return (
      <button
        {...props}
        ref={ref}
        type={type}
        className={classes(variants[variant], className)}
      />
    );
  },
);
