import { PaginationItem } from "./PaginationItem";
import type { PaginationProps } from "./type";
import classNames from "classnames";
import { useSlicedPages } from "@/hooks/useSlicedPages";

type MobileViewPaginationProps = Pick<
  PaginationProps,
  "onChangeCurrentPage" | "currentPage" | "isFetching" | "name"
> & {
  totalPage: number;
};

export const MobileViewPagination = (props: MobileViewPaginationProps) => {
  const { onChangeCurrentPage, currentPage, totalPage, isFetching, name } = props;

  const { showNext, showPrev } = useSlicedPages({
    currentPage,
    totalPage,
  });

  return (
    <div className="flex items-center gap-2">
      <PaginationItem
        label={<span className="i-ri-arrow-left-s-line text-2xl" />}
        isActive={false}
        onChangeCurrentPage={() => {
          onChangeCurrentPage(currentPage - 1);
        }}
        disabled={isFetching || !showPrev}
        id={`${name}-prev-page`}
        ariaLabel="go to the prev page"
      />

      <div
        className={classNames("whitespace-nowrap text-sm font-medium px-3", {
          "text-[var(--color-text-tertiary)]": isFetching,
          "text-[var(--color-text-secondary)]": !isFetching,
        })}
      >{`${currentPage} / ${totalPage}`}</div>

      <PaginationItem
        label={<span className="i-ri-arrow-right-s-line text-2xl" />}
        isActive={false}
        onChangeCurrentPage={() => {
          onChangeCurrentPage(currentPage + 1);
        }}
        disabled={isFetching || !showNext}
        id={`${name}-next-page`}
        ariaLabel="go to the next page"
      />
    </div>
  );
};
