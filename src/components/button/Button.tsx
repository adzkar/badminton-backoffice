import classNames from "classnames";
import { useRef, type MouseEventHandler } from "react";
import { createRipple } from "@/utils/ripple";
import type { ButtonColor, ButtonProps, ButtonSize, ButtonVariant } from "./type";

/**
 * Standard button. Use it for every clickable action instead of a raw `<button>`.
 *
 * Use `color="danger"` for destructive actions and pass `isLoading` while a mutation
 * is pending so the admin cannot double-submit. Add visible text, not only an `icon`,
 * for important actions (tooltips do not show on touch devices).
 *
 * @example
 * <Button variant="filled" color="primary" isLoading={isPending} onClick={handleSave}>
 *   Save
 * </Button>
 */
export const Button = (props: ButtonProps) => {
  const {
    type = "button",
    size = "medium",
    children,
    variant = "filled",
    color = "primary",
    className,
    onClick,
    disabled,
    isLoading,
    form,
    icon,
    iconPosition = "left",
    ...restProps
  } = props;

  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClick: MouseEventHandler<HTMLButtonElement> = (event) => {
    if (disabled || isLoading) return;

    const button = buttonRef.current;
    if (button) {
      createRipple(button, { clientX: event.clientX, clientY: event.clientY });
    }

    onClick?.(event);
  };

  return (
    <button
      {...restProps}
      ref={buttonRef}
      type={type}
      className={classNames(
        "btn",
        getButtonVariantClass(variant, color),
        getButtonSizeClass(size),
        isLoading && "btn-loading",
        className,
      )}
      onClick={disabled || isLoading ? undefined : handleClick}
      disabled={disabled || isLoading}
      form={form}
    >
      {/* left icon */}
      {icon && iconPosition === "left" && <span className="inline-flex items-center">{icon}</span>}

      {/* label/content */}
      {children}

      {/* right icon (e.g. chevron) */}
      {icon && iconPosition === "right" && <span className="inline-flex items-center">{icon}</span>}
    </button>
  );
};

const getButtonVariantClass = (variant: ButtonVariant, color: ButtonColor): string => {
  // Map variant + color combinations to design system classes
  if (variant === "filled") {
    if (color === "danger") return "btn-danger";
    return "btn-primary"; // default filled
  }

  if (variant === "outlined") {
    if (color === "danger") return "btn-outline-danger";
    return "btn-secondary"; // outlined primary maps to secondary (ghost with border)
  }

  if (variant === "text") {
    if (color === "danger") return "btn-text-danger";
    return "btn-ghost";
  }

  return "btn-primary";
};

const getButtonSizeClass = (size: ButtonSize): string => {
  switch (size) {
    case "small":
      return "btn-sm";
    case "large":
      return "btn-lg";
    case "medium":
    default:
      return "";
  }
};
