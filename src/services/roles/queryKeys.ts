import type { ListRolesQuery } from "@/types/roles";

export const queryKeys = {
  getRoles: (query?: ListRolesQuery) => ["roles", "list", query] as const,
};
