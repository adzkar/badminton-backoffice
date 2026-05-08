import { useMemo } from "react";

export const defaultPaginationOptions = [10, 25, 50, 80, 120];

const MAX_SHOWED_PAGE = 5;

interface UseSlicedPagesParams {
  totalPage: number;
  currentPage: number;
  maxShowedPage?: number;
}

/**
 * Custom hook for slicing pages in pagination.
 * @param params The parameters for slicing pages
 * @returns An object containing sliced pages, navigation visibility, and previous/next page visibility
 */
export const useSlicedPages = (params: UseSlicedPagesParams) => {
  const { currentPage, totalPage, maxShowedPage = MAX_SHOWED_PAGE } = params;

  const showNavigation = totalPage > maxShowedPage;
  const showPrev = currentPage > 1;
  const showNext = currentPage < totalPage;

  // Calculate startIndex directly from currentPage
  const startIndex = Math.max(
    1,
    Math.min(currentPage - Math.floor(maxShowedPage / 2), totalPage - maxShowedPage + 1),
  );

  const slicedPages = useMemo(() => {
    return Array.from({ length: Math.min(maxShowedPage, totalPage) }, (_, index) =>
      Math.min(index + startIndex, totalPage),
    );
  }, [maxShowedPage, totalPage, startIndex]);

  return { slicedPages, showNavigation, showNext, showPrev };
};
