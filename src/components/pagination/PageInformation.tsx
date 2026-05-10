import type { PaginationProps } from "./type";

type PageInformationProps = Pick<PaginationProps, "total" | "pageSize" | "currentPage">;

export const PageInformation = (props: PageInformationProps) => {
  const { total, pageSize, currentPage } = props;

  const firstItem = (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, total);

  return (
    <div className="antialiased whitespace-nowrap text-sm text-stone-600">{`${firstItem} - ${lastItem} of ${total}`}</div>
  );
};
