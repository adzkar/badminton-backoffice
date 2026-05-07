import type { ListTransactionTypesQuery } from "@/types/transaction-types";

export const queryKeys = {
  getTransactionTypes: (query?: ListTransactionTypesQuery) =>
    ["transaction-types", "list", query] as const,
  getTransactionType: (id: string) => ["transaction-types", "detail", id] as const,
};
