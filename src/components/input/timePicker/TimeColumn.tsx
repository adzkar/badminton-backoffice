import classNames from "classnames";
import { memo, useEffect, useRef } from "react";

interface TimeColumnProps {
  items: string[];
  selected: string | null;
  onSelect: (v: string) => void;
  label: string;
}

export const TimeColumn = memo(function TimeColumn(props: TimeColumnProps) {
  const { items, selected, onSelect, label } = props;
  const listRef = useRef<HTMLDivElement>(null);

  // Scroll to selected item on mount
  useEffect(() => {
    if (!listRef.current || !selected) return;
    const el = listRef.current.querySelector('[data-selected="true"]') as HTMLElement | null;
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [selected]);

  return (
    <div className="flex flex-col flex-1 min-w-0">
      <div className="text-xs text-gray-400 font-medium text-center py-1 border-b border-gray-100 sticky top-0 bg-white z-10">
        {label}
      </div>
      <div ref={listRef} className="overflow-y-auto max-h-44 flex flex-col gap-0.5 p-1">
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
                  ? "bg-indigo-100 text-indigo-700 font-medium"
                  : "text-gray-800 hover:bg-indigo-50",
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
