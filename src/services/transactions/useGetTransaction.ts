import { useQuery } from "@tanstack/react-query";
import { transactionEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Transaction } from "@/types/transactions";
import type { DetailResponse } from "@/types/common";

async function getTransaction(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<Transaction>> {
  const response = await fetch(transactionEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Transaction>>(response);
}

/**
 * Get transaction.
 *
 * `GET /tournaments/{tournamentId}/transactions/{id}` (`transactionEndpoints.getById`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetTransaction = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getTransaction(tournamentId, id),
    queryFn: () => getTransaction(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
