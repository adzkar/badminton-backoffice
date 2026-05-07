import type { ListPlayerPairsQuery } from "@/types/player-pairs";

export const queryKeys = {
  getPlayerPairs: (tournamentId: string, query?: ListPlayerPairsQuery) =>
    ["tournaments", tournamentId, "player-pairs", "list", query] as const,
  getPlayerPair: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "player-pairs", "detail", id] as const,
  createPlayerPair: (tournamentId: string) =>
    ["tournaments", tournamentId, "player-pairs", "create"] as const,
  updatePlayerPair: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "player-pairs", "update", id] as const,
  deletePlayerPair: (tournamentId: string) =>
    ["tournaments", tournamentId, "player-pairs", "delete"] as const,
  restorePlayerPair: (tournamentId: string) =>
    ["tournaments", tournamentId, "player-pairs", "restore"] as const,
};
