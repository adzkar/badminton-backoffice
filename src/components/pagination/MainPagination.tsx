import { type PaginationProps } from "./type";
import { useIsSmallerThanTablet } from "@/hooks/useScreenSize";
import { DesktopViewPagination } from "./DesktopViewPagination";
import { MobileViewPagination } from "./MobileViewPagination";

type MainPaginationProps = Pick<
  PaginationProps,
  | "currentPage"
  | "onChangeCurrentPage"
  | "total"
  | "isFetching"
  | "pageSize"
  | "name"
  | "hideOnOnePage"
>;

/** Internal to `Pagination`: the page-number buttons. */
export const MainPagination = (props: MainPaginationProps) => {
  const {
    currentPage,
    onChangeCurrentPage,
    total,
    isFetching = false,
    pageSize,
    name,
    hideOnOnePage,
  } = props;

  const totalPage: number = Math.ceil(total / pageSize);
  const isSmallerThanTablet = useIsSmallerThanTablet();

  if (hideOnOnePage && totalPage === 1) {
    return null;
  }

  return (
    <div className="flex w-full py-6">
      <div className="flex justify-center flex-1">
        {!isSmallerThanTablet && (
          <DesktopViewPagination
            currentPage={currentPage}
            onChangeCurrentPage={onChangeCurrentPage}
            totalPage={totalPage}
            isFetching={isFetching}
            name={name}
          />
        )}

        {isSmallerThanTablet && (
          <MobileViewPagination
            currentPage={currentPage}
            onChangeCurrentPage={onChangeCurrentPage}
            totalPage={totalPage}
            isFetching={isFetching}
            name={name}
          />
        )}
      </div>
    </div>
  );
};
