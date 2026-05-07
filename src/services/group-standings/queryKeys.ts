export const queryKeys = {
  getAllGroupStandings: (tournamentId: string) =>
    ["tournaments", tournamentId, "groups", "standings"] as const,
  getGroupStandings: (tournamentId: string, groupId: string) =>
    ["tournaments", tournamentId, "groups", groupId, "standings"] as const,
};
