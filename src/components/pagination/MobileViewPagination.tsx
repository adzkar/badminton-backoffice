import { PaginationItem } from "./PaginationItem";
import type { PaginationProps } from "./type";
import classNames from "classnames";
import { Icon } from "@iconify/react";
import { useSlicedPages } from "@/hooks/useSlicedPages";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

type MobileViewPaginationProps = Pick<
  PaginationProps,
  "onChangeCurrentPage" | "currentPage" | "isFetching" | "name"
> & {
  totalPage: number;
};

export const MobileViewPagination = (props: MobileViewPaginationProps) => {
  const { onChangeCurrentPage, currentPage, totalPage, isFetching, name } = props;

  const t = useMessages(common).pagination;
  const { showNext, showPrev } = useSlicedPages({
    currentPage,
    totalPage,
  });

  return (
    <div className="flex items-center gap-2">
      <PaginationItem
        label={<Icon icon="ri:arrow-left-s-line" />}
        isActive={false}
        onChangeCurrentPage={() => {
          onChangeCurrentPage(currentPage - 1);
        }}
        disabled={isFetching || !showPrev}
        id={`${name}-prev-page`}
        ariaLabel={t.previous}
      />

      <div
        className={classNames("whitespace-nowrap text-sm font-medium px-3", {
          "text-[var(--color-text-tertiary)]": isFetching,
          "text-[var(--color-text-secondary)]": !isFetching,
        })}
      >{`${currentPage} / ${totalPage}`}</div>

      <PaginationItem
        label={<Icon icon="ri:arrow-right-s-line" />}
        isActive={false}
        onChangeCurrentPage={() => {
          onChangeCurrentPage(currentPage + 1);
        }}
        disabled={isFetching || !showNext}
        id={`${name}-next-page`}
        ariaLabel={t.next}
      />
    </div>
  );
};
