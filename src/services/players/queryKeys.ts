import type { ListPlayersQuery } from "@/types/players";

export const queryKeys = {
  getPlayers: (tournamentId: string, query?: ListPlayersQuery) =>
    ["tournaments", tournamentId, "players", "list", query] as const,
  getPlayer: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "players", "detail", id] as const,
  createPlayer: (tournamentId: string) =>
    ["tournaments", tournamentId, "players", "create"] as const,
  updatePlayer: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "players", "update", id] as const,
  deletePlayer: (tournamentId: string) =>
    ["tournaments", tournamentId, "players", "delete"] as const,
  restorePlayer: (tournamentId: string) =>
    ["tournaments", tournamentId, "players", "restore"] as const,
};
