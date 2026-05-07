import classNames from "classnames";
import { useRef, type MouseEventHandler } from "react";
import { LoadingAnimation } from "../loadingAnimation/LoadingDots";
import type { ButtonColor, ButtonProps, ButtonSize, ButtonVariant } from "./type";
import { createRipple } from "@/utils/ripple";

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
      type={type}
      ref={buttonRef}
      className={classNames(
        "group relative inline-flex justify-center items-center overflow-hidden border-[1px] font-medium rounded-md focus:outline-none focus:ring-0 focus:ring-offset-0 focus:ring-transparent cursor-pointer focus:shadow-none",
        buttonStyling(variant, color),
        disabledStyling,
        isLoading && loadingStyling,
        buttonSize(variant, size),
        className,
      )}
      onClick={disabled || isLoading ? undefined : handleClick}
      disabled={disabled}
      form={form}
    >
      {/* left icon */}
      {icon && iconPosition === "left" && (
        <span className="mr-1.5 inline-flex items-center">{icon}</span>
      )}

      {/* label/content */}
      {children}

      {/* right icon (e.g. chevron) */}
      {icon && iconPosition === "right" && (
        <span className="ml-1.5 inline-flex items-center">{icon}</span>
      )}

      {/* loading */}
      {isLoading && variant !== "text" && (
        <span className="ml-2 mt-1 inline-flex items-center">
          <LoadingAnimation
            className={classNames(
              "w-4 h-4",
              variant === "filled" && "text-white",
              variant === "outlined" && color === "danger" && "nd-color-danger",
            )}
          />
        </span>
      )}
    </button>
  );
};

const buttonStyling = (variant: ButtonVariant, color: ButtonColor): string => {
  switch (variant) {
    case "filled":
      switch (color) {
        case "primary":
          return "text-white bg-indigo-500 border-transparent hover:bg-indigo-600/95 transition-colors duration-200";
        case "danger":
          return "text-white nd-bg-danger border-transparent hover:opacity-90 transition-colors duration-200";
        default:
          return "";
      }
    case "outlined":
      switch (color) {
        case "primary":
          return "border-indigo-500 text-indigo-500 bg-transparent hover:bg-indigo-50/55 transition-colors duration-200";
        case "danger":
          return "nd-border-danger nd-color-danger bg-transparent hover:bg-red-50 transition-colors duration-200";
        default:
          return "";
      }
    case "text":
      switch (color) {
        case "primary":
          return "nd-color-primary-800 hover:opacity-80 border-transparent p-0 transition-colors duration-200";
        case "danger":
          return "nd-color-danger hover:opacity-90 border-transparent p-0 transition-colors duration-200";
        default:
          return "";
      }
    default:
      return "";
  }
};

const buttonSize = (variant: ButtonVariant, size: ButtonSize): string => {
  if (variant === "text") {
    switch (size) {
      case "small":
        return "font-normal text-xs";
      case "medium":
        return "font-normal text-sm";
      case "large":
        return "font-normal text-base";
      default:
        return "";
    }
  }

  switch (size) {
    case "small":
      return "py-1 px-3 text-xs";
    case "medium":
      return "py-2 px-4 text-sm";
    case "large":
      return "py-3 px-6 text-base";
    default:
      return "";
  }
};
const disabledStyling =
  "disabled:!bg-gray-400 disabled:!text-white disabled:cursor-not-allowed disabled:hover:!opacity-100 disabled:!border-transparent";

const loadingStyling = "animate-pulse opacity-80 cursor-not-allowed pointer-events-none";
