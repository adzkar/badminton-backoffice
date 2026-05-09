export const PASSWORD_LEN_MIN = 10;

export const USER_ROLES = {
  VIEWER: "viewer",
  ADMIN: "admin",
  SUPER_ADMIN: "superadmin",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];
