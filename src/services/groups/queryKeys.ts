import type { ListGroupsQuery } from "@/types/groups";

export const queryKeys = {
  getGroups: (tournamentId: string, query?: ListGroupsQuery) =>
    ["tournaments", tournamentId, "groups", "list", query] as const,
  getGroup: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "groups", "detail", id] as const,
  createGroup: (tournamentId: string) => ["tournaments", tournamentId, "groups", "create"] as const,
  updateGroup: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "groups", "update", id] as const,
  deleteGroup: (tournamentId: string) => ["tournaments", tournamentId, "groups", "delete"] as const,
  restoreGroup: (tournamentId: string) =>
    ["tournaments", tournamentId, "groups", "restore"] as const,
  getAllGroupStandings: (tournamentId: string) =>
    ["tournaments", tournamentId, "groups", "standings"] as const,
  getGroupStandings: (tournamentId: string, groupId: string) =>
    ["tournaments", tournamentId, "groups", groupId, "standings"] as const,
};
