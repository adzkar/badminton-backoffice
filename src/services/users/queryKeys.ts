import type { ListUsersQuery } from "@/types/users";

export const queryKeys = {
  getUsers: (query?: ListUsersQuery) => ["users", "list", query] as const,
  getUser: (id: string) => ["users", "detail", id] as const,
  createUser: () => ["users", "create"] as const,
  updateUser: (id: string) => ["users", "update", id] as const,
  deleteUser: () => ["users", "delete"] as const,
  restoreUser: () => ["users", "restore"] as const,
};
