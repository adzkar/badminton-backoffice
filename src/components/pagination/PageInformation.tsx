import type { PaginationProps } from "./type";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

type PageInformationProps = Pick<PaginationProps, "total" | "pageSize" | "currentPage">;

export const PageInformation = (props: PageInformationProps) => {
  const { total, pageSize, currentPage } = props;

  const firstItem = (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, total);
  const t = useMessages(common).pagination;

  return (
    <div className="antialiased whitespace-nowrap text-sm text-stone-600">
      {t.range(firstItem, lastItem, total)}
    </div>
  );
};
