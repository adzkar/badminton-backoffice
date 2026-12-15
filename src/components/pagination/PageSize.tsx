import { Select } from "../input/Select";
import { defaultPaginationOptions, type PaginationProps } from "./type";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

type PageSizeProps = Pick<
  PaginationProps,
  "pageSize" | "onChangePageSize" | "name" | "pageSizeOptions"
>;

/** Internal to `Pagination`: the rows-per-page selector (options `pageSizeOptions`). */
export const PageSize = (props: PageSizeProps) => {
  const {
    pageSize = defaultPaginationOptions[0],
    onChangePageSize,
    name,
    pageSizeOptions = [],
  } = props;

  const t = useMessages(common).pagination;

  const options = pageSizeOptions.map((item) => {
    return {
      label: `${item}`,
      value: item,
    };
  });

  return (
    <div className="flex items-center flex-2 text-sm">
      <div className="antialiased">{t.pageSize}</div>

      <div className="ml-2">
        <Select
          name={`${name}-pagesize`}
          placeholder={t.pageSize}
          onChange={(value) => {
            onChangePageSize(value);
          }}
          options={options}
          value={pageSize}
        />
      </div>
    </div>
  );
};
