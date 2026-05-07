import type { ListCommunitiesQuery } from "@/types/communities";

export const queryKeys = {
  getCommunities: (tournamentId: string, query?: ListCommunitiesQuery) =>
    ["tournaments", tournamentId, "communities", "list", query] as const,
  getCommunity: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "communities", "detail", id] as const,
  createCommunity: (tournamentId: string) =>
    ["tournaments", tournamentId, "communities", "create"] as const,
  updateCommunity: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "communities", "update", id] as const,
  deleteCommunity: (tournamentId: string) =>
    ["tournaments", tournamentId, "communities", "delete"] as const,
  restoreCommunity: (tournamentId: string) =>
    ["tournaments", tournamentId, "communities", "restore"] as const,
};
