import classNames from "classnames";

interface DataListValueProps {
  children: React.ReactNode;
  className?: string;
}

export const DataListValue = ({ children, className }: DataListValueProps) => {
  return (
    <dd className={classNames("w-full min-w-0 text-sm text-primary wrap-anywhere", className)}>
      {children}
    </dd>
  );
};
