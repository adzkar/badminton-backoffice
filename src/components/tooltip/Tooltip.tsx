import classNames from "classnames";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getTooltipPosition, type TooltipPosition } from "./type";
import "./index.css";

type TooltipProps = {
  id: string;
  content: string;
  children: ReactNode;
  position?: TooltipPosition;
  className?: string;
  disabled?: boolean;
};

/**
 * Hover tooltip for short text. Does not appear on touch devices, so never use it as the
 * only way to understand an action; show a visible label instead. `id` must be unique.
 */
export function Tooltip({
  id,
  content,
  children,
  position = "top",
  className = "",
  disabled = false,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  // exit animation
  const [isExiting, setIsExiting] = useState(false);

  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isVisible || !triggerRef.current) return;

    const updatePosition = () => {
      const tmpPopoverPosition = getTooltipPosition(triggerRef, {
        position,
        tooltipRef,
      });

      if (tmpPopoverPosition) {
        setTooltipPosition(tmpPopoverPosition);
      }
    };

    // Initial position calculation
    updatePosition();

    // Recalculate on resize and scroll
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isVisible, position]);

  const onClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsExiting(false);
      setIsVisible(false);
    }, 150);
  };

  return (
    <div className={classNames("relative inline-flex")}>
      <div
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={onClose}
        onFocus={() => setIsVisible(true)}
        onBlur={onClose}
        aria-describedby="tooltip"
        tabIndex={0}
        className="inline-flex"
        ref={triggerRef}
      >
        {children}
      </div>
      {!disabled &&
        isVisible &&
        createPortal(
          <div
            id={`tooltip-${id}`}
            ref={tooltipRef}
            role="tooltip"
            className={classNames(
              "z-50 px-2 py-2 text-sm text-white bg-gray-900/90 rounded-md",
              "tooltip-base",
              isVisible && !isExiting && `tooltip-enter-${position}`,
              isExiting && `tooltip-exit-${position}`,
              className,
            )}
            style={{
              position: "fixed",
              top: `${tooltipPosition.top}px`,
              left: `${tooltipPosition.left}px`,
              width: `${tooltipPosition}px`,
            }}
          >
            {content}
          </div>,
          document.body,
        )}
    </div>
  );
}
