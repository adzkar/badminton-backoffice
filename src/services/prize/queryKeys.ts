import type { ListPrizeConfigsQuery, ListPrizeRanksQuery } from "@/types/prize";

export const queryKeys = {
  getPrizeConfigs: (tournamentId: string, query?: ListPrizeConfigsQuery) =>
    ["tournaments", tournamentId, "prize-configs", "list", query] as const,
  getPrizeConfig: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "prize-configs", "detail", id] as const,
  createPrizeConfig: (tournamentId: string) =>
    ["tournaments", tournamentId, "prize-configs", "create"] as const,
  updatePrizeConfig: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "prize-configs", "update", id] as const,
  deletePrizeConfig: (tournamentId: string) =>
    ["tournaments", tournamentId, "prize-configs", "delete"] as const,
  restorePrizeConfig: (tournamentId: string) =>
    ["tournaments", tournamentId, "prize-configs", "restore"] as const,
  getPrizeRanks: (tournamentId: string, query?: ListPrizeRanksQuery) =>
    ["tournaments", tournamentId, "prize-ranks", "list", query] as const,
  getPrizeRank: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "prize-ranks", "detail", id] as const,
  createPrizeRank: (tournamentId: string) =>
    ["tournaments", tournamentId, "prize-ranks", "create"] as const,
  updatePrizeRank: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "prize-ranks", "update", id] as const,
  deletePrizeRank: (tournamentId: string) =>
    ["tournaments", tournamentId, "prize-ranks", "delete"] as const,
  restorePrizeRank: (tournamentId: string) =>
    ["tournaments", tournamentId, "prize-ranks", "restore"] as const,
  markPrizeRankPaid: (tournamentId: string) =>
    ["tournaments", tournamentId, "prize-ranks", "mark-paid"] as const,
  voidPrizeRankPayout: (tournamentId: string) =>
    ["tournaments", tournamentId, "prize-ranks", "void-payout"] as const,
};
