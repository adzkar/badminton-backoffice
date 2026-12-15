import { PaginationItem } from "./PaginationItem";
import type { PaginationProps } from "./type";
import { useSlicedPages } from "@/hooks/useSlicedPages";
import { Icon } from "@iconify/react";
import { LoadingAnimation } from "../loadingAnimation/LoadingDots";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

type DesktopViewPaginationProps = Pick<
  PaginationProps,
  "currentPage" | "onChangeCurrentPage" | "isFetching" | "name"
> & {
  totalPage: number;
};

export const DesktopViewPagination = (props: DesktopViewPaginationProps) => {
  const { currentPage, onChangeCurrentPage, isFetching, totalPage, name } = props;

  const t = useMessages(common).pagination;
  const { slicedPages, showNavigation, showNext, showPrev } = useSlicedPages({
    currentPage,
    totalPage,
  });

  return (
    <div className="flex items-center gap-1">
      {!isFetching && showNavigation && showPrev && (
        <PaginationItem
          label={<Icon icon="ri:arrow-left-s-line" />}
          isActive={false}
          onChangeCurrentPage={() => {
            onChangeCurrentPage(currentPage - 1);
          }}
          id={`${name}-prev-page`}
          ariaLabel={t.previous}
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
              ariaLabel={t.page(page)}
              id={`${name}-page-${page}`}
            />
          );
        })}
      {!isFetching && showNavigation && showNext && (
        <PaginationItem
          label={<Icon icon="ri:arrow-right-s-line" />}
          isActive={false}
          onChangeCurrentPage={() => {
            onChangeCurrentPage(currentPage + 1);
          }}
          id={`${name}-next-page`}
          ariaLabel={t.next}
        />
      )}
    </div>
  );
};
