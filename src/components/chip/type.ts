import type { CSSProperties, PropsWithChildren } from "react";

export type ChipColorsType =
  | "red"
  | "yellow"
  | "orange"
  | "blue"
  | "indigo"
  | "default"
  | "green"
  | "grey"
  | "pink";

export type ChipSizeType = "sm" | "md" | "lg";

export interface ChipProps extends PropsWithChildren {
  value?: string | number | boolean;
  onRemove?: (value: string | number | boolean) => void;
  color?: ChipColorsType;
  style?: CSSProperties;
  className?: string;
  size?: ChipSizeType;
}
