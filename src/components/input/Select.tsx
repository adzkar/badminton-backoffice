import classNames from "classnames";
import { useState, useEffect, useRef, memo, useMemo, useCallback } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { Popover } from "@/components/popover/Popover";
import type { SelectOption, SelectProps } from "./types";
import { SearchInput } from "./SearchInput";
import { filterTree, flatten } from "@/utils/array";
import { Caption } from "@/components/text/Caption";

interface SelectTriggerProps {
  name: string;
  disabled?: boolean;
  isLoading?: boolean;
  isOpen: boolean;
  error?: string;
  success?: string;
  prefixIcon?: React.ReactNode;
  onPrefixIconClick?: () => void;
  selectedLabel?: string;
  placeholder?: string;
  className?: string;
  size?: "sm" | "md";
  selectedIcon?: React.ReactNode;
}

const SelectTrigger = memo(function SelectTrigger(props: SelectTriggerProps) {
  const {
    name,
    disabled,
    isLoading,
    isOpen,
    error,
    success,
    prefixIcon,
    onPrefixIconClick,
    selectedLabel,
    placeholder,
    size = "md",
    className,
    selectedIcon,
  } = props;

  return (
    <button
      type="button"
      id={`select-${name}`}
      disabled={disabled}
      className={classNames(
        "input text-left flex items-center",
        isLoading ? "!pr-14" : "!pr-8",
        prefixIcon ? "!pl-9" : "",
        error && "border-error",
        success && "border-success",
        className,
      )}
    >
      {prefixIcon && (
        <span
          onClick={(e) => {
            if (!disabled && onPrefixIconClick) {
              e.stopPropagation();
              onPrefixIconClick();
            }
          }}
          className={classNames(
            "absolute left-3 inline-flex items-center justify-center text-tertiary max-lg:touch-hit-area",
            disabled || !onPrefixIconClick
              ? "cursor-not-allowed pointer-events-none text-muted"
              : "cursor-pointer hover:text-secondary",
          )}
        >
          {prefixIcon}
        </span>
      )}

      <span className="flex items-center gap-1.5 min-w-0 flex-1">
        {selectedIcon && (
          <span className="inline-flex items-center shrink-0 text-tertiary">{selectedIcon}</span>
        )}

        <span
          className={classNames(
            "flex-1 min-w-0 block truncate",
            !selectedLabel && "text-muted",
            disabled && "text-secondary",
            !disabled && selectedLabel && "text-primary",
            size === "sm" ? "text-xs" : "text-sm",
          )}
        >
          {selectedLabel || placeholder}
        </span>
      </span>

      {!isLoading && (
        <span
          className={classNames(
            "absolute right-3 inline-flex items-center pointer-events-none text-tertiary",
          )}
        >
          <svg
            className={classNames("w-4 h-4 transition-transform", isOpen && "rotate-180")}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      )}

      {isLoading && (
        <span className="absolute right-3 inline-flex items-center justify-center text-tertiary">
          <LoadingAnimation className="w-4 h-4" />
        </span>
      )}
    </button>
  );
});

/**
 * Single-select dropdown built on `Popover`. Controlled: pass `value`, `options` and `onChange`.
 * Supports search (`isSearchable` + `onSearch`) and infinite loading
 * (`onLoadMore`, `hasMore`, `isLoadingMore`; see `docs/select-infinite-scroll.md`).
 * Show validation text with `error`. Option rows and nested expand chevrons use touch-sized
 * hit areas below `lg`.
 *
 * @example
 * <Select name="court" label="Court" value={courtId} options={options} onChange={setCourtId} />
 */
export function Select<T = string>(props: SelectProps<T>) {
  const {
    label,
    placeholder,
    name,
    value,
    options,
    onChange,
    disabled,
    isLoading,
    required,
    message,
    error,
    success,
    prefixIcon,
    onPrefixIconClick,
    direction = "column",
    className,
    isSearchable = false,
    size = "md",
    onSearch,
    onLoadMore,
    hasMore,
    isLoadingMore,
  } = props;

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const hasScrolledToSelectedRef = useRef(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const flattenOptions = useMemo(() => {
    return flatten(options, (item) => item.options);
  }, [options]);
  const selectedOption = flattenOptions.find((opt) => Object.is(opt.value, value));

  const filteredOptions = useMemo(() => {
    if (!isSearchable) return options;
    if (!searchQuery.trim()) return options;

    const q = searchQuery.toLowerCase();

    return filterTree(
      options,
      (item) => item.options,
      (item, children) => ({ ...item, options: children }),
      (item) => item.label.toLowerCase().includes(q),
    );
  }, [options, isSearchable, searchQuery]);

  const handleSelect = (optionValue: T) => {
    onChange(optionValue);
    setIsOpen(false);
    setSearchQuery("");
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    onSearch?.(value);
  };

  useEffect(() => {
    if (isOpen && isSearchable && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen, isSearchable]);

  useEffect(() => {
    if (!isOpen) {
      hasScrolledToSelectedRef.current = false;
      return;
    }

    if (hasScrolledToSelectedRef.current) {
      return;
    }

    if (!listRef.current || value === undefined) {
      return;
    }

    hasScrolledToSelectedRef.current = true;

    requestAnimationFrame(() => {
      const selectedElement = listRef.current?.querySelector(
        '[data-selected="true"]',
      ) as HTMLElement;
      selectedElement?.scrollIntoView({ block: "center" });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Infinite scroll - Intersection Observer for load more
  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasMore && !isLoadingMore && onLoadMore) {
        onLoadMore();
      }
    },
    [hasMore, isLoadingMore, onLoadMore],
  );

  useEffect(() => {
    if (!onLoadMore || !loadMoreRef.current) return;

    const observer = new IntersectionObserver(handleIntersection, {
      root: listRef.current,
      rootMargin: "0px 0px 50px 0px",
      threshold: 0,
    });

    observer.observe(loadMoreRef.current);

    return () => observer.disconnect();
  }, [handleIntersection, onLoadMore]);

  const displayPlaceholder = placeholder || "Select a value";

  return (
    <div
      className={classNames(
        "flex w-full",
        direction === "row" ? "flex-row gap-4" : "flex-col",
        className,
      )}
    >
      {label && (
        <label
          className={classNames(
            "block text-secondary",
            direction === "row" ? "flex items-center flex-shrink-0 text-sm w-32" : "text-xs mb-1",
            size === "md" && direction === "row" && "h-9.5",
            size === "sm" && direction === "row" && "h-8.5",
          )}
        >
          {required && <span className="text-error mr-1">*</span>}
          {label}
        </label>
      )}
      <div className={classNames("min-w-0", direction === "row" ? "flex-1" : "")}>
        <Popover
          id={name}
          trigger={
            <SelectTrigger
              name={name}
              disabled={disabled}
              isLoading={isLoading}
              isOpen={isOpen}
              error={error}
              prefixIcon={prefixIcon}
              onPrefixIconClick={onPrefixIconClick}
              selectedLabel={selectedOption?.label}
              selectedIcon={selectedOption?.icon}
              placeholder={displayPlaceholder}
              size={size}
            />
          }
          position="bottom"
          isOpen={isOpen && !disabled}
          onOpenChange={() => {
            if (!isLoading) {
              setIsOpen((prev) => !prev);
            }
          }}
          rootClassName="w-full"
          triggerClassName="w-full"
          fullWidth
          className="z-100"
        >
          <div ref={listRef} className="flex flex-col w-full max-h-56 overflow-y-auto gap-1">
            {isSearchable && (
              <div className="sticky top-0 bg-secondary pb-1">
                <SearchInput
                  ref={searchInputRef}
                  type="text"
                  name="search-gender"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Find"
                  className=""
                  onClick={(e) => e.stopPropagation()}
                  isLoading={isLoading}
                  onClear={() => setSearchQuery("")}
                />
              </div>
            )}
            {filteredOptions.length === 0 && !isLoading ? (
              <div className="px-3 py-2 text-sm text-muted">No options</div>
            ) : (
              <>
                {filteredOptions.map((option, index) => {
                  return (
                    <SelectItem
                      key={index}
                      handleSelect={handleSelect}
                      option={option}
                      value={value}
                    />
                  );
                })}
                {/* Load more sentinel and loading indicator */}
                {(hasMore || isLoadingMore) && (
                  <div ref={loadMoreRef} className="py-2 flex justify-center items-center">
                    {isLoadingMore && <LoadingAnimation className="w-4 h-4 text-tertiary" />}
                  </div>
                )}
              </>
            )}
          </div>
        </Popover>
        {message && <Caption className="text-secondary mt-1">{message}</Caption>}
        {error && <Caption className="text-error mt-1">{error}</Caption>}
        {success && <Caption className="text-success mt-1">{success}</Caption>}
      </div>
    </div>
  );
}

type SelectItemProps<T> = {
  value: T | undefined;
  option: SelectOption<T>;
  size?: "sm" | "md";
  handleSelect: (value: T) => void;
};

function SelectItem<T>(props: SelectItemProps<T>) {
  const { handleSelect, option, size, value } = props;

  const hasSubMenu = !!option?.options;
  const isSelected = Object.is(option.value, value);

  const [isOpen, setIsOpen] = useState(true);

  return (
    <div
      onClick={() => {
        if (!option?.disabled) {
          handleSelect(option.value);
        }
      }}
      data-selected={isSelected}
    >
      <div
        className={classNames(
          "w-full px-3 py-2 text-left transition-colors rounded-md flex items-center justify-between max-lg:min-h-touch",
          option.disabled ? "cursor-not-allowed" : "hover:bg-tertiary cursor-pointer",
          isSelected && "bg-accent/10 text-accent",
          !isSelected && !option.disabled && "text-primary",
          size === "sm" ? "text-xs" : "text-sm",
          hasSubMenu && "hover:bg-tertiary cursor-pointer",
          option.className,
        )}
        onClick={() => {
          if (hasSubMenu) {
            setIsOpen((prev) => !prev);
          }
        }}
      >
        <span
          className={classNames(
            option.disabled && !hasSubMenu && "text-muted",
            "flex items-center",
          )}
        >
          {option.icon && (
            <span className="inline-flex items-center mr-2 text-tertiary">{option.icon}</span>
          )}
          {option.label}
        </span>

        {hasSubMenu && (
          <div className="relative rounded-full hover:bg-tertiary w-[20px] h-[20px] flex items-center justify-center max-lg:touch-hit-area">
            <svg
              className={classNames("w-4 h-4 transition-transform", isOpen ? "" : "rotate-180")}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        )}
      </div>
      {hasSubMenu && (
        <div className={classNames("transition-all mt-1", isOpen ? "visible" : "hidden")}>
          {option?.options?.map((item, index) => {
            return (
              <div key={index} className="pl-2">
                <SelectItem handleSelect={handleSelect} option={item} value={value} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
