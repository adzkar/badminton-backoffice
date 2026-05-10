import type { ReactNode } from "react";

export type TabsVariant = "underline" | "pill";
export type TabsSize = "sm" | "md" | "lg";

export interface TabItem {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  variant?: TabsVariant;
  size?: TabsSize;
  className?: string;
  fullWidth?: boolean;
}
