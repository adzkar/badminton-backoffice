import type { ChipColorsType } from "@/components/chip/type";
import { USER_ROLES, UserRole } from "@/constants/user";

/**
 * Get color for role display in Chip components
 */
export const getRoleColor = (role: UserRole): ChipColorsType => {
  switch (role) {
    case USER_ROLES.SUPER_ADMIN:
      return "error";
    case USER_ROLES.ADMIN:
      return "warning";
    case USER_ROLES.VIEWER:
      return "success";
    default:
      return "neutral";
  }
};

/**
 * Format role string for display (title case)
 */
export const formatRole = (role: UserRole): string => {
  switch (role) {
    case USER_ROLES.SUPER_ADMIN:
      return "Super Admin";
    case USER_ROLES.ADMIN:
      return "Admin";
    case USER_ROLES.VIEWER:
      return "Viewer";
  }
};
