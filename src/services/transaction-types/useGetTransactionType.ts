import { useQuery } from "@tanstack/react-query";
import { transactionTypeEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { TransactionType } from "@/types/transaction-types";
import type { DetailResponse } from "@/types/common";

async function getTransactionType(id: string): Promise<DetailResponse<TransactionType>> {
  const response = await fetch(transactionTypeEndpoints.getById(id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<TransactionType>>(response);
}

export const useGetTransactionType = (id: string) => {
  return useQuery({
    queryKey: queryKeys.getTransactionType(id),
    queryFn: () => getTransactionType(id),
    enabled: !!id,
  });
};
