import type { ListTournamentPlayersQuery } from "@/types/player-registration";

export const queryKeys = {
  getTournamentPlayers: (tournamentId: string, query?: ListTournamentPlayersQuery) =>
    ["tournaments", tournamentId, "player-registrations", "list", query] as const,
  getTournamentPlayer: (tournamentId: string, playerId: string) =>
    ["tournaments", tournamentId, "player-registrations", "detail", playerId] as const,
  registerPlayer: (tournamentId: string, playerId: string) =>
    ["tournaments", tournamentId, "player-registrations", playerId, "register"] as const,
  unregisterPlayer: (tournamentId: string, playerId: string) =>
    ["tournaments", tournamentId, "player-registrations", playerId, "unregister"] as const,
  getRegistrationSummary: (tournamentId: string) =>
    ["tournaments", tournamentId, "player-registrations", "summary"] as const,
};
