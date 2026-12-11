import { useMutation } from "@tanstack/react-query";
import { transactionEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Transaction } from "@/types/transactions";
import type { DetailResponse } from "@/types/common";

async function restoreTransaction(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<Transaction>> {
  const response = await fetch(transactionEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Transaction>>(response);
}

/**
 * Restore transaction.
 *
 * `POST /tournaments/{tournamentId}/transactions/{id}/restore` (`transactionEndpoints.restore`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`
 * (see `docs/map/services.md`). The API answers `409` when the restore is not allowed; the global
 * handler alerts it, so keep the row as is. The UI exposes it to superadmin only.
 */
export const useRestoreTransaction = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restoreTransaction(tournamentId, id),
  });
};
