import type { ListCourtsQuery } from "@/types/courts";

export const queryKeys = {
  getCourts: (tournamentId: string, query?: ListCourtsQuery) =>
    ["tournaments", tournamentId, "courts", "list", query] as const,
  getCourt: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "courts", "detail", id] as const,
  createCourt: (tournamentId: string) => ["tournaments", tournamentId, "courts", "create"] as const,
  updateCourt: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "courts", "update", id] as const,
  deleteCourt: (tournamentId: string) => ["tournaments", tournamentId, "courts", "delete"] as const,
  restoreCourt: (tournamentId: string) =>
    ["tournaments", tournamentId, "courts", "restore"] as const,
};
