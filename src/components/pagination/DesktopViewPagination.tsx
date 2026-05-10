import { Icon } from "@iconify/react";
import { PaginationItem } from "./PaginationItem";
import type { PaginationProps } from "./type";
import { useSlicedPages } from "@/hooks/useSlicedPages";
import { LoadingAnimation } from "../loadingAnimation/LoadingDots";

type DesktopViewPaginationProps = Pick<
  PaginationProps,
  "currentPage" | "onChangeCurrentPage" | "isFetching" | "name"
> & {
  totalPage: number;
};

export const DesktopViewPagination = (props: DesktopViewPaginationProps) => {
  const { currentPage, onChangeCurrentPage, isFetching, totalPage, name } = props;

  const { slicedPages, showNavigation, showNext, showPrev } = useSlicedPages({
    currentPage,
    totalPage,
  });

  return (
    <div className="flex items-center gap-1">
      {!isFetching && showNavigation && showPrev && (
        <PaginationItem
          label={
            <div>
              <Icon icon="ri:arrow-drop-left-line" className="text-2xl" />
            </div>
          }
          isActive={false}
          onChangeCurrentPage={() => {
            onChangeCurrentPage(currentPage - 1);
          }}
          id={`${name}-prev-page`}
          ariaLabel="go to the prev page"
        />
      )}

      {isFetching && <LoadingAnimation className="w-4 h-4 nd-text" />}
      {!isFetching &&
        slicedPages.map((page) => {
          const isActive = page === currentPage;

          return (
            <PaginationItem
              key={page}
              isActive={isActive}
              label={page}
              onChangeCurrentPage={() => {
                onChangeCurrentPage(page);
              }}
              ariaLabel={`go to the ${page}`}
              id={`${name}-page-${page}`}
            />
          );
        })}
      {!isFetching && showNavigation && showNext && (
        <PaginationItem
          label={
            <div>
              <Icon icon="ri:arrow-drop-right-line" className="text-2xl" />
            </div>
          }
          isActive={false}
          onChangeCurrentPage={() => {
            onChangeCurrentPage(currentPage + 1);
          }}
          id={`${name}-next-page`}
          ariaLabel="go to the next page"
        />
      )}
    </div>
  );
};
