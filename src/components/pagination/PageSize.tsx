import { Select } from "../input/Select";
import { defaultPaginationOptions, type PaginationProps } from "./type";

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

  const options = pageSizeOptions.map((item) => {
    return {
      label: `${item}`,
      value: item,
    };
  });

  return (
    <div className="flex items-center flex-2 text-sm">
      <div className="antialiased">Show</div>

      <div className="ml-2">
        <Select
          name={`${name}-pagesize`}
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
