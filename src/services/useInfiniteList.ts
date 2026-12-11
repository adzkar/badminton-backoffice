import { useInfiniteQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import type { ListResponse } from "@/types/common";

interface UseInfiniteListOptions<T> {
  queryKey: readonly unknown[];
  fetchPage: (page: number) => Promise<ListResponse<T>>;
  enabled?: boolean;
  limit: number;
}

interface InfiniteListResult<T> {
  items: T[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  loadMore: () => void;
}

/**
 * Accumulate a paginated list for an infinite-scroll select.
 *
 * Uses `useInfiniteQuery` so a scope or filter change starts a fresh first-page accumulation
 * instead of mixing rows from the previous query. `queryKey` must include every scope, filter,
 * and page-size input but must not include `page`; the hook appends its own infinite-list
 * discriminator and supplies the current page to `fetchPage` through TanStack Query's `pageParam`.
 */
export function useInfiniteList<T>({
  queryKey,
  fetchPage,
  enabled = true,
  limit,
}: UseInfiniteListOptions<T>): InfiniteListResult<T> {
  const query = useInfiniteQuery({
    queryKey: [...queryKey, "infinite"],
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.data.items.length === limit ? allPages.length + 1 : undefined,
    enabled,
  });

  const items = useMemo(
    () => query.data?.pages.flatMap((page) => page.data.items) ?? [],
    [query.data],
  );

  const { fetchNextPage, hasNextPage, isFetchingNextPage } = query;
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return {
    items,
    isLoading: query.isLoading,
    isLoadingMore: isFetchingNextPage,
    hasMore: hasNextPage ?? false,
    loadMore,
  };
}
