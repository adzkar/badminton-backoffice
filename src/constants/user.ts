export const PASSWORD_LEN_MIN = 12;

export const USER_ROLES = {
  VIEWER: "viewer",
  ADMIN: "admin",
  SUPER_ADMIN: "superadmin",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const ROLE_NAME_TO_ID: Record<string, number> = {
  superadmin: 1,
  admin: 2,
  viewer: 3,
};
