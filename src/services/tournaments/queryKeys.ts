import type { ListTournamentsQuery } from "@/types/tournaments";

export const queryKeys = {
  getTournaments: (query?: ListTournamentsQuery) => ["tournaments", "list", query] as const,
  getTournament: (id: string) => ["tournaments", "detail", id] as const,
  createTournament: () => ["tournaments", "create"] as const,
  updateTournament: (id: string) => ["tournaments", "update", id] as const,
  deleteTournament: () => ["tournaments", "delete"] as const,
  restoreTournament: () => ["tournaments", "restore"] as const,
};
