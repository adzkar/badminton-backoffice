import type { ListMatchesQuery } from "@/types/matches";

export const queryKeys = {
  getMatches: (tournamentId: string, query?: ListMatchesQuery) =>
    ["tournaments", tournamentId, "matches", "list", query] as const,
  getMatch: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "matches", "detail", id] as const,
  createMatch: (tournamentId: string) =>
    ["tournaments", tournamentId, "matches", "create"] as const,
  updateMatch: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "matches", "update", id] as const,
  seedMatch: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "matches", id, "seed"] as const,
  startMatch: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "matches", id, "start"] as const,
  completeMatch: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "matches", id, "complete"] as const,
  walkoverMatch: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "matches", id, "walkover"] as const,
  correctScore: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "matches", id, "correct-score"] as const,
  unseedA: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "matches", id, "unseed", "a"] as const,
  unseedB: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "matches", id, "unseed", "b"] as const,
  reset: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "matches", id, "reset"] as const,
  clearSchedule: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "matches", id, "clear-schedule"] as const,
  /** Mutation key shared by every start request, so any view can find the pending one. */
  startingMatches: ["matches", "start"] as const,
  generateBracket: (tournamentId: string) =>
    ["tournaments", tournamentId, "brackets", "generate"] as const,
};
