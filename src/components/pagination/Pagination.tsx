import classNames from "classnames";
import { PageInformation } from "./PageInformation";
import { PageSize } from "./PageSize";
import { defaultPaginationOptions, type PaginationProps } from "./type";
import { MainPagination } from "./MainPagination";
import { useIsSmallPhone } from "../../hooks/useScreenSize";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

/**
 * Page controls (page buttons, page size, "x of y" text) with desktop and mobile variants.
 * Normally passed through `Table`'s `pagination` prop. `name` is the item label
 * (e.g. "players"). Page state belongs to the caller (`currentPage`, `pageSize`).
 */
export const Pagination = (props: PaginationProps) => {
  const {
    total,
    pageSize,
    onChangePageSize,
    currentPage,
    onChangeCurrentPage,
    className,
    name,
    hideOnOnePage = false,
    pageSizeOptions = defaultPaginationOptions,
  } = props;
  const isSmallPhone = useIsSmallPhone();
  const t = useMessages(common).pagination;

  return (
    <div
      className={classNames("flex justify-end", className)}
      id={`${name}-pagination`}
      role="region"
      aria-label={t.label}
    >
      <div className="flex items-center gap-3">
        <PageInformation total={total} pageSize={pageSize} currentPage={currentPage} />

        <MainPagination
          currentPage={currentPage}
          onChangeCurrentPage={onChangeCurrentPage}
          total={total}
          pageSize={pageSize}
          name={name}
          hideOnOnePage={hideOnOnePage}
        />

        {!isSmallPhone && (
          <PageSize
            pageSize={pageSize}
            onChangePageSize={onChangePageSize}
            name={`${name}-page-size`}
            pageSizeOptions={pageSizeOptions}
          />
        )}
      </div>
    </div>
  );
};
