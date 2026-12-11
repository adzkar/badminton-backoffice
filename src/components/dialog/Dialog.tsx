import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import classNames from "classnames";
import { Icon } from "@iconify/react";
import "./index.css";
import { Subtitle } from "../text/Subtitle";
import { createPortal } from "react-dom";

export type DialogProps = {
  isOpen: boolean;
  onClose?: () => void;
  title: string;
  children: ReactNode;
  containerClassName?: string;
  className?: string;
  disableClickOutside?: boolean;
};

const DIALOG_DURATION = 150; // ms — should match --dialog-duration

/**
 * Modal dialog rendered in a portal, used for every create/update/delete/detail form
 * and confirmation. Closing plays a ~150 ms exit animation, then calls `onClose`.
 * Clicking outside closes it unless `disableClickOutside` is set (set it on forms
 * with unsaved input).
 *
 * The panel is capped at `100vw - 2rem`; below `md` it fills that width and ignores
 * `min-w-*`/`w-*` from `className`. From `md` up, caller widths apply unchanged.
 *
 * @example
 * <Dialog isOpen={open} onClose={() => setOpen(false)} title="Delete court">
 *   ...
 * </Dialog>
 */
export function Dialog({
  isOpen,
  onClose,
  title,
  children,
  containerClassName = "",
  className = "",
  disableClickOutside = false,
}: DialogProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [isExiting, setIsExiting] = useState(false);

  const handleClose = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      setIsExiting(false);
      onClose?.();
    }, DIALOG_DURATION);
  }, [onClose]);

  useEffect(() => {
    const onClickOutside = () => {
      if (!disableClickOutside) handleClose();
    };

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // Ignore clicks on popovers (they're portaled siblings, not children)
      const clickedInsidePopover = (target as Element).closest('[id^="popover-content-"]');
      if (clickedInsidePopover) {
        return;
      }

      // Ignore click inside another opened dialog (they're portaled siblings, not children)
      const clickedInsideDialog = (target as Element).closest('[role="dialog"]');
      if (clickedInsideDialog) {
        return;
      }

      // Check if click is outside the dialog container
      if (containerRef.current && !containerRef.current.contains(target)) {
        onClickOutside();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [disableClickOutside, handleClose]);

  if (!isOpen && !isExiting) return null;

  return createPortal(
    <div
      className="fixed inset-0 overflow-y-auto flex justify-center"
      style={{ zIndex: "var(--z-modal)" }}
    >
      <div
        className={classNames(
          "fixed inset-0 bg-black",
          isExiting ? "dialog-backdrop-out" : "dialog-backdrop",
        )}
        aria-hidden="true"
      />

      <div ref={containerRef} className={containerClassName}>
        <div
          className={classNames(
            "relative rounded-xl bg-secondary text-left shadow-xl p-6 sm:mt-40 mt-16 border border-default",
            // Never wider than the viewport. Below md the panel fills the width and callers'
            // `min-w-*` / `w-*` are overridden (min-width would otherwise beat max-width).
            "max-w-[calc(100vw-2rem)] max-md:w-[calc(100vw-2rem)] max-md:min-w-0!",
            isExiting ? "dialog-panel-out" : "dialog-panel",
            className,
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-headline"
        >
          <div className="flex items-center justify-between mb-4">
            <Subtitle className="leading-6" id="modal-headline">
              {title}
            </Subtitle>
            {!!onClose && (
              <button onClick={handleClose} className="btn btn-ghost btn-icon" aria-label="Close">
                <Icon icon="ri:close-line" className="w-5 h-5" />
              </button>
            )}
          </div>
          <div className="mt-2">{children}</div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
