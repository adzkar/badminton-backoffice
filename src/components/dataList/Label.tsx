import classNames from "classnames";

interface DataListLabelProps {
  children: React.ReactNode;
  className?: string;
}

export const DataListLabel = ({ children, className }: DataListLabelProps) => {
  return (
    <dt
      className={classNames(
        "min-w-[120px] text-tertiary text-nowrap text-xs font-medium uppercase tracking-wide",
        className,
      )}
    >
      {children}
    </dt>
  );
};
