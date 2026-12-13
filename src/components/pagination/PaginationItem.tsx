import classNames from "classnames";
import { type JSX, useRef, type MouseEvent } from "react";
import { createRipple } from "../../utils/ripple";

interface PaginationItemProps {
  isActive: boolean;
  label: string | number | JSX.Element;
  onChangeCurrentPage: () => void;
  id?: string;
  ariaLabel?: string;
  ariaCurrent?: "page" | undefined;
  disabled?: boolean;
}

export const PaginationItem = (props: PaginationItemProps) => {
  const { isActive, label, onChangeCurrentPage, id, ariaLabel, ariaCurrent, disabled } = props;
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;

    const button = buttonRef.current;
    if (button) {
      createRipple(button, { clientX: event.clientX, clientY: event.clientY });
    }

    onChangeCurrentPage();
  };

  return (
    <button
      id={id}
      ref={buttonRef}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      className={classNames(
        "relative overflow-hidden p-2 min-w-[2rem] min-h-[2rem] max-lg:min-h-touch max-lg:min-w-touch rounded-md text-sm flex justify-center items-center cursor-pointer font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2",
        {
          "bg-[var(--color-accent)] text-[var(--color-bg-primary)] hover:bg-[var(--color-accent-hover)] shadow-sm":
            isActive,
          "bg-[var(--color-bg-tertiary)] border border-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)] hover:border-[var(--color-accent-dim)]":
            !isActive && !disabled,
          "bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-tertiary)] cursor-not-allowed":
            disabled,
        },
      )}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onChangeCurrentPage();
        }
      }}
      disabled={disabled}
    >
      {label}
    </button>
  );
};
