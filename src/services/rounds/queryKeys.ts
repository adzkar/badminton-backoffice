import type { ListRoundsQuery } from "@/types/rounds";

export const queryKeys = {
  getRounds: (phaseId: string, query?: ListRoundsQuery) =>
    ["phases", phaseId, "rounds", "list", query] as const,
  getRound: (phaseId: string, id: string) => ["phases", phaseId, "rounds", "detail", id] as const,
  createRound: (phaseId: string) => ["phases", phaseId, "rounds", "create"] as const,
  updateRound: (phaseId: string, id: string) =>
    ["phases", phaseId, "rounds", "update", id] as const,
  deleteRound: (phaseId: string) => ["phases", phaseId, "rounds", "delete"] as const,
  restoreRound: (phaseId: string) => ["phases", phaseId, "rounds", "restore"] as const,
};
