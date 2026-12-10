import { useMutation } from "@tanstack/react-query";
import { transactionEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deleteTransaction(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(transactionEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

/**
 * Delete transaction.
 *
 * `DELETE /tournaments/{tournamentId}/transactions/{id}` (`transactionEndpoints.delete`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useDeleteTransaction = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => deleteTransaction(tournamentId, id),
  });
};
