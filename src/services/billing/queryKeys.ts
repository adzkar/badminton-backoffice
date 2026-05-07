export const queryKeys = {
  getPlayerOutstanding: (tournamentId: string, playerId: string) =>
    ["tournaments", tournamentId, "billing", "players", playerId, "outstanding"] as const,
  getPlayerReceipts: (tournamentId: string, playerId: string) =>
    ["tournaments", tournamentId, "billing", "players", playerId, "receipts"] as const,
  getPlayerSummary: (tournamentId: string, playerId: string) =>
    ["tournaments", tournamentId, "billing", "players", playerId, "summary"] as const,
  getCommunityOutstanding: (tournamentId: string, communityId: string) =>
    ["tournaments", tournamentId, "billing", "communities", communityId, "outstanding"] as const,
  getCommunityReceipts: (tournamentId: string, communityId: string) =>
    ["tournaments", tournamentId, "billing", "communities", communityId, "receipts"] as const,
  getCommunitySummary: (tournamentId: string, communityId: string) =>
    ["tournaments", tournamentId, "billing", "communities", communityId, "summary"] as const,
};
