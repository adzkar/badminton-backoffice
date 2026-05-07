import type { ListPhasesQuery } from "@/types/phases";

export const queryKeys = {
  getPhases: (tournamentId: string, query?: ListPhasesQuery) =>
    ["tournaments", tournamentId, "phases", "list", query] as const,
  getPhase: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "phases", "detail", id] as const,
  createPhase: (tournamentId: string) => ["tournaments", tournamentId, "phases", "create"] as const,
  updatePhase: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "phases", "update", id] as const,
  deletePhase: (tournamentId: string) => ["tournaments", tournamentId, "phases", "delete"] as const,
  restorePhase: (tournamentId: string) =>
    ["tournaments", tournamentId, "phases", "restore"] as const,
};
