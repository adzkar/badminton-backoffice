import type { RefObject } from "react";

export type TooltipPosition = "top" | "bottom" | "left" | "right";

interface GetTooltipPositionParams {
  position: TooltipPosition;
  tooltipRef?: RefObject<HTMLDivElement | null>; // Optional: for dynamic dimensions
}

export const getTooltipPosition = (
  triggerRef: RefObject<HTMLDivElement | null>,
  options: GetTooltipPositionParams,
) => {
  const { position, tooltipRef } = options;

  if (!triggerRef.current) return { top: 0, left: 0 };

  const triggerRect = triggerRef.current.getBoundingClientRect();

  // Use actual popover dimensions if available, otherwise use estimates
  const popoverWidth = tooltipRef?.current?.offsetWidth || 160;
  const popoverHeight = tooltipRef?.current?.offsetHeight || 200;

  const gap = 8; // gap between trigger and popover (equivalent to mt-2, mb-2, etc.)

  let top = 0;
  let left = 0;

  switch (position) {
    case "top":
      top = triggerRect.top - popoverHeight - gap;
      left = triggerRect.left + triggerRect.width / 2 - popoverWidth / 2;
      break;

    case "bottom":
      top = triggerRect.bottom + gap;
      left = triggerRect.left + triggerRect.width / 2 - popoverWidth / 2;
      break;

    case "left":
      top = triggerRect.top + triggerRect.height / 2 - popoverHeight / 2;
      left = triggerRect.left - popoverWidth - gap;
      break;

    case "right":
      top = triggerRect.top + triggerRect.height / 2 - popoverHeight / 2;
      left = triggerRect.right + gap;
      break;
  }

  return {
    top,
    left,
  };
};
