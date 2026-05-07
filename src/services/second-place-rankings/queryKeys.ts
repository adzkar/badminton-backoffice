export const queryKeys = {
  getSecondPlaceRankings: (tournamentId: string) =>
    ["tournaments", tournamentId, "second-place-rankings", "list"] as const,
  generateSecondPlaceRankings: (tournamentId: string) =>
    ["tournaments", tournamentId, "second-place-rankings", "generate"] as const,
};
