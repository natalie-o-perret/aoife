import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentPropsWithoutRef,
} from "react";
import { classes, syncDialog } from "@meridian-ui/core";
import { Button } from "./button.js";

export interface DialogProps extends ComponentPropsWithoutRef<"dialog"> {
  id: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(
  function Dialog(
    {
      id,
      title,
      open,
      onOpenChange,
      onCancel,
      onClose,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) {
    const element = useRef<HTMLDialogElement>(null);
    const currentOpen = useRef(open);
    currentOpen.current = open;
    useImperativeHandle(ref, () => element.current!, []);
    useEffect(() => {
      syncDialog(element.current!, open);
    }, [open]);
    useEffect(() => {
      const dialog = element.current!;
      return () => syncDialog(dialog, false);
    }, []);
    return (
      <dialog
        {...props}
        ref={element}
        id={id}
        className={classes("meridian-dialog", className)}
        style={{ inset: 0, margin: "auto", ...style }}
        aria-labelledby={`${id}-title`}
        onCancel={(event) => {
          onCancel?.(event);
          if (event.defaultPrevented) return;
          event.preventDefault();
          onOpenChange(false);
        }}
        onClose={(event) => {
          onClose?.(event);
          const dialog = event.currentTarget;
          if (!open || dialog.open || !dialog.isConnected) return;
          onOpenChange(false);
          // Native method="dialog" also requests a change, never owns caller state.
          queueMicrotask(() => {
            if (dialog.isConnected) syncDialog(dialog, currentOpen.current);
          });
        }}
      >
        <header className="meridian-dialog-header">
          <h2 id={`${id}-title`}>{title}</h2>
          <Button
            variant="icon"
            aria-label={`Close ${title}`}
            onClick={() => onOpenChange(false)}
          >
            <span aria-hidden="true">×</span>
          </Button>
        </header>
        <div className="meridian-dialog-content">{children}</div>
      </dialog>
    );
  },
);
