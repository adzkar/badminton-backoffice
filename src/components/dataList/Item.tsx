interface DataListItemProps {
  children: React.ReactNode;
}

export const DataListItem = ({ children }: DataListItemProps) => {
  return (
    <div className="flex gap-4 py-3 border-b border-[var(--color-border-subtle)] last:border-b-0">
      {children}
    </div>
  );
};
