import { useQuery } from "@tanstack/react-query";
import { transactionTypeEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { TransactionType } from "@/types/transaction-types";

async function getTransactionType(id: string): Promise<TransactionType> {
  const response = await fetch(transactionTypeEndpoints.getById(id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<TransactionType>(response);
}

export const useGetTransactionType = (id: string) => {
  return useQuery({
    queryKey: queryKeys.getTransactionType(id),
    queryFn: () => getTransactionType(id),
    enabled: !!id,
  });
};
