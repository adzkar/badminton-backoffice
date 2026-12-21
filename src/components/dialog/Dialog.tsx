import { useCallback, useLayoutEffect, useId, useRef, useState, type ReactNode } from "react";
import classNames from "classnames";
import { Icon } from "@iconify/react";
import "./index.css";
import { Subtitle } from "../text/Subtitle";
import { createPortal } from "react-dom";
import { useLocale } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

export type DialogProps = {
  isOpen: boolean;
  onClose?: () => void;
  title: string;
  children: ReactNode;
  containerClassName?: string;
  className?: string;
  disableClickOutside?: boolean;
  disableClose?: boolean;
};

const DIALOG_DURATION = 150; // ms — should match --dialog-duration

/**
 * Modal dialog rendered in a portal, used for every create/update/delete/detail form
 * and confirmation. Closing plays a ~150 ms exit animation, then calls `onClose`.
 * Escape and outside clicks close it only with onClose and unless `disableClickOutside` is set (set it on forms
 * with unsaved input). `disableClose` blocks every close path; use it while a mutation is pending
 * when the dialog may close only on success.
 *
 * Focus starts on the dialog container so no action is armed, stays in the top dialog,
 * including its popovers, and returns to the opener.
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
  disableClose = false,
}: DialogProps) {
  const titleId = useId();
  const { locale } = useLocale();
  const containerRef = useRef<HTMLDivElement>(null);

  const [isExiting, setIsExiting] = useState(false);

  const handleClose = useCallback(() => {
    if (!onClose || isExiting || disableClose) return;
    setIsExiting(true);
    setTimeout(() => {
      setIsExiting(false);
      onClose?.();
    }, DIALOG_DURATION);
  }, [onClose, isExiting, disableClose]);

  const visible = isOpen || isExiting;
  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!visible || !root) return;
    const opener = document.activeElement;
    const controls = () =>
      Array.from(
        root.querySelectorAll<HTMLElement>(
          "button, input, select, textarea, a[href], [tabindex], [contenteditable=true]",
        ),
      ).filter(
        (el) =>
          el.tabIndex >= 0 &&
          !el.matches(":disabled") &&
          el.getClientRects().length &&
          !el.closest("[inert]"),
      );
    const top = () => Array.from(document.querySelectorAll("[data-modal-root]")).at(-1) === root;
    const focusRoot = () => root.focus();
    const contain = (event: FocusEvent) => {
      if (top() && !root.contains(event.target as Node)) focusRoot();
    };
    const wrap = (event: KeyboardEvent) => {
      if (!top() || event.key !== "Tab" || event.defaultPrevented) return;
      const items = controls();
      const first = items[0] ?? root;
      const last = items.at(-1) ?? root;
      if (
        !items.includes(document.activeElement as HTMLElement) ||
        document.activeElement === (event.shiftKey ? first : last)
      ) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    if (top()) focusRoot();
    document.addEventListener("focusin", contain);
    document.addEventListener("keydown", wrap);
    return () => {
      document.removeEventListener("focusin", contain);
      document.removeEventListener("keydown", wrap);
      if (
        (top() || document.activeElement === document.body) &&
        opener instanceof HTMLElement &&
        opener.isConnected
      )
        opener.focus();
    };
  }, [visible]);

  if (!isOpen && !isExiting) return null;

  return createPortal(
    <div
      ref={containerRef}
      data-modal-root=""
      lang={locale}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing)
          return;
        if (containerRef.current?.querySelector("[data-popover]")) return;
        event.stopPropagation();
        if (!disableClickOutside && !event.repeat) handleClose();
      }}
      className="fixed inset-0 overflow-y-auto flex justify-center"
      style={{ zIndex: "var(--z-modal)" }}
    >
      <div
        className={classNames(
          "fixed inset-0 bg-black",
          isExiting ? "dialog-backdrop-out" : "dialog-backdrop",
        )}
        onMouseDown={() => {
          if (!disableClickOutside) handleClose();
        }}
        aria-hidden="true"
      />

      <div className={containerClassName}>
        <div
          className={classNames(
            "relative rounded-xl bg-secondary text-left shadow-xl p-6 sm:mt-40 mt-16 border border-default",
            // Never wider than the viewport. Below md the panel fills the width and callers'
            // `min-w-*` / `w-*` are overridden (min-width would otherwise beat max-width).
            "max-w-[calc(100vw-2rem)] max-md:w-[calc(100vw-2rem)] max-md:min-w-0!",
            isExiting ? "dialog-panel-out" : "dialog-panel",
            className,
          )}
        >
          <div className="flex items-center justify-between mb-4">
            <Subtitle className="leading-6" id={titleId}>
              {title}
            </Subtitle>
            {!!onClose && (
              <button
                onClick={handleClose}
                disabled={disableClose}
                className="btn btn-ghost btn-icon"
                aria-label={common[locale].close}
              >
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
