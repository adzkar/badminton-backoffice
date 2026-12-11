import type { ListTransactionsQuery } from "@/types/transactions";

export const queryKeys = {
  getTransactions: (tournamentId: string, query?: ListTransactionsQuery) =>
    ["tournaments", tournamentId, "transactions", "list", query] as const,
  getTransaction: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "transactions", "detail", id] as const,
  createTransaction: (tournamentId: string) =>
    ["tournaments", tournamentId, "transactions", "create"] as const,
  updateTransaction: (tournamentId: string, id: string) =>
    ["tournaments", tournamentId, "transactions", "update", id] as const,
  deleteTransaction: (tournamentId: string) =>
    ["tournaments", tournamentId, "transactions", "delete"] as const,
  restoreTransaction: (tournamentId: string) =>
    ["tournaments", tournamentId, "transactions", "restore"] as const,
};
