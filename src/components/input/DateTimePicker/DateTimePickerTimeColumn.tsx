import classNames from "classnames";
import { memo, useEffect, useRef } from "react";

interface DateTimePickerTimeColumnProps {
  items: string[];
  selected: string | null;
  onSelect: (v: string) => void;
  label: string;
}

export const DateTimePickerTimeColumn = memo(function DateTimePickerTimeColumn(
  props: DateTimePickerTimeColumnProps,
) {
  const { items, selected, onSelect, label } = props;
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!listRef.current || !selected) return;
    const el = listRef.current.querySelector('[data-selected="true"]') as HTMLElement | null;
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [selected]);

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-0 h-full">
      <div className="text-xs text-tertiary font-medium text-center py-1 border-b border-default sticky top-0 bg-primary z-10">
        {label}
      </div>
      <div ref={listRef} className="overflow-y-auto h-full flex flex-col gap-0.5 p-1">
        {items.map((item) => {
          const isSelected = item === selected;
          return (
            <button
              key={item}
              type="button"
              data-selected={isSelected}
              onClick={() => onSelect(item)}
              className={classNames(
                "w-full px-2 py-1.5 rounded-md text-sm text-center transition-colors max-lg:min-h-touch",
                isSelected
                  ? "bg-accent/10 text-accent font-medium"
                  : "text-primary hover:bg-tertiary",
              )}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
});
