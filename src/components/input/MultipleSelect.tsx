import classNames from "classnames";
import { useState, useEffect, useRef, memo, useMemo, useCallback } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { Popover } from "@/components/popover/Popover";
import type { MultipleSelectProps, SelectOption } from "./types";
import { SearchInput } from "./SearchInput";
import { filterTree, flatten } from "@/utils/array";
import { Caption } from "@/components/text/Caption";
import type { ReactNode } from "react";
import { Chip } from "@/components/chip/Chip";
import { Checkbox } from "./Checkbox";

interface MultipleSelectTriggerProps {
  name: string;
  disabled?: boolean;
  isLoading?: boolean;
  isOpen: boolean;
  error?: string;
  success?: string;
  prefixIcon?: ReactNode;
  onPrefixIconClick?: () => void;
  selectedOptions: SelectOption<unknown>[];
  placeholder?: string;
  size?: "sm" | "md";
  className?: string;
  onRemove: (value: unknown) => void;
}

const MultipleSelectTrigger = memo(function MultipleSelectTrigger(
  props: MultipleSelectTriggerProps,
) {
  const {
    name,
    disabled,
    isLoading,
    isOpen,
    error,
    success,
    prefixIcon,
    onPrefixIconClick,
    selectedOptions,
    placeholder,
    size = "md",
    className,
    onRemove,
  } = props;

  const hasSelected = selectedOptions.length > 0;

  return (
    <button
      type="button"
      id={`select-${name}`}
      disabled={disabled}
      className={classNames(
        "relative appearance-none flex items-start w-full px-3 py-2 border border-gray-400/65 rounded-md focus-nd-border-primary text-sm text-left min-h-[38px] max-lg:min-h-touch",
        disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white cursor-pointer",
        isLoading ? "pr-14" : "pr-8",
        prefixIcon ? "pl-9" : "",
        error && "border-red-500",
        success && "border-green-600",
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
            "absolute left-3 inline-flex items-center justify-center text-gray-500 max-lg:touch-hit-area",
            disabled || !onPrefixIconClick
              ? "cursor-not-allowed pointer-events-none text-gray-400"
              : "cursor-pointer",
          )}
        >
          {prefixIcon}
        </span>
      )}

      <span className="flex-1 w-0 flex flex-wrap gap-1">
        {hasSelected ? (
          selectedOptions.map((opt, i) => (
            <Chip key={i} size={size} onRemove={() => onRemove(opt.value)}>
              {opt.label}
            </Chip>
          ))
        ) : (
          <span className={classNames("text-gray-400", size === "sm" ? "text-xs" : "text-sm")}>
            {placeholder}
          </span>
        )}
      </span>

      {!isLoading && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center pointer-events-none text-gray-500">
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
        <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center text-gray-500">
          <LoadingAnimation className="w-4 h-4" />
        </span>
      )}
    </button>
  );
});

type SelectAllState = "all" | "some" | "none";

interface SelectAllItemProps {
  state: SelectAllState;
  onClick: () => void;
  size?: "sm" | "md";
  /**
   * True when maxSelected is already reached and none of the visible items
   * are selected — clicking would do nothing, so we dim the row.
   */
  maxReached: boolean;
}

function SelectAllItem({ state, onClick, size = "md", maxReached }: SelectAllItemProps) {
  const isAll = state === "all";
  const isSome = state === "some";

  return (
    <div
      onClick={maxReached ? undefined : onClick}
      className={classNames(
        "w-full px-3 py-2 text-left transition-colors rounded-md flex items-center gap-2 max-lg:min-h-touch",
        maxReached ? "cursor-not-allowed opacity-40" : "hover:bg-indigo-50 cursor-pointer",
        size === "sm" ? "text-xs" : "text-sm",
      )}
    >
      {/* Tri-state checkbox */}
      <span
        className={classNames(
          "flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-colors",
          isAll
            ? "bg-indigo-600 border-indigo-600"
            : isSome
              ? "bg-white border-indigo-600"
              : "border-gray-300 bg-white",
        )}
      >
        {isAll && (
          <svg
            className="w-2.5 h-2.5 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
        {/* Indeterminate dash */}
        {isSome && <span className="w-2 h-0.5 bg-indigo-600 rounded-sm block" />}
      </span>

      <span className="flex-1 font-medium text-gray-700">
        {isAll ? "Deselect All" : "Select All"}
      </span>
    </div>
  );
}

/**
 * Multi-select dropdown with a "Select all" row, optional search and `maxSelected`, and infinite
 * loading (`onLoadMore`). Controlled: pass `value` (array), `options` and `onChange`.
 * Same field props as `Select` (`label`, `error`, `message`, `direction`). Option rows and nested
 * expand chevrons use touch-sized hit areas below `lg`.
 */
export function MultipleSelect<T = string>(props: MultipleSelectProps<T>) {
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
    maxSelected,
    onLoadMore,
    hasMore,
    isLoadingMore,
  } = props;

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const flattenOptions = useMemo(() => flatten(options, (item) => item.options), [options]);

  const selectedOptions = useMemo(
    () => flattenOptions.filter((opt) => value.some((v) => Object.is(opt.value, v))),
    [flattenOptions, value],
  );

  const filteredOptions = useMemo(() => {
    if (!isSearchable || !searchQuery.trim()) return options;
    const q = searchQuery.toLowerCase();
    return filterTree(
      options,
      (item) => item.options,
      (item, children) => ({ ...item, options: children }),
      (item) => item.label.toLowerCase().includes(q),
    );
  }, [options, isSearchable, searchQuery]);

  /**
   * Leaf nodes within the currently visible (filtered) option tree,
   * excluding disabled ones — these are the candidates for Select All.
   */
  const filteredLeafNodes = useMemo(() => {
    const flat = flatten(filteredOptions, (item) => item.options);
    return flat.filter((opt) => !opt.options?.length && !opt.disabled);
  }, [filteredOptions]);

  const selectedFilteredCount = filteredLeafNodes.filter((opt) =>
    value.some((v) => Object.is(v, opt.value)),
  ).length;

  const selectAllState: SelectAllState =
    selectedFilteredCount === 0
      ? "none"
      : selectedFilteredCount === filteredLeafNodes.length
        ? "all"
        : "some";

  /**
   * maxReached: the limit is full AND none of the currently visible leaf
   * nodes are selected (so clicking Select All would genuinely do nothing).
   */
  const maxReached =
    maxSelected !== undefined && value.length >= maxSelected && selectAllState === "none";

  const handleSelectAll = () => {
    if (selectAllState === "all") {
      // Deselect every visible leaf node
      const filteredValues = new Set(filteredLeafNodes.map((o) => o.value));
      onChange(value.filter((v) => !filteredValues.has(v)));
    } else {
      // Add unselected visible leaf nodes, capped by maxSelected
      const alreadySelected = new Set(value);
      const toAdd = filteredLeafNodes
        .filter((o) => !alreadySelected.has(o.value))
        .map((o) => o.value);
      const slots = maxSelected !== undefined ? maxSelected - value.length : Infinity;
      onChange([...value, ...toAdd.slice(0, slots)]);
    }
  };

  const handleSelect = (optionValue: T) => {
    const isAlreadySelected = value.some((v) => Object.is(v, optionValue));
    if (isAlreadySelected) {
      onChange(value.filter((v) => !Object.is(v, optionValue)));
    } else {
      if (maxSelected !== undefined && value.length >= maxSelected) return;
      onChange([...value, optionValue]);
    }
  };

  const handleRemove = (optionValue: T) => {
    onChange(value.filter((v) => !Object.is(v, optionValue)));
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    onSearch?.(val);
  };

  useEffect(() => {
    if (isOpen && isSearchable && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen, isSearchable]);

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
      className={classNames("flex", direction === "row" ? "flex-row gap-4" : "flex-col", className)}
    >
      {label && (
        <label
          className={classNames(
            "block text-gray-700",
            direction === "row" ? "flex items-center flex-shrink-0 w-32 text-sm" : "text-xs mb-1",
            size === "md" && direction === "row" && "h-9.5",
            size === "sm" && direction === "row" && "h-8.5",
          )}
        >
          {required && <span className="text-red-500 mr-1">*</span>}
          {label}
        </label>
      )}
      <div className={classNames(direction === "row" ? "flex-1" : "")}>
        <Popover
          id={name}
          trigger={
            <MultipleSelectTrigger
              name={name}
              disabled={disabled}
              isLoading={isLoading}
              isOpen={isOpen}
              error={error}
              prefixIcon={prefixIcon}
              onPrefixIconClick={onPrefixIconClick}
              selectedOptions={selectedOptions as SelectOption<unknown>[]}
              placeholder={displayPlaceholder}
              size={size}
              onRemove={(v) => handleRemove(v as T)}
            />
          }
          position="bottom"
          isOpen={isOpen && !disabled}
          onOpenChange={() => {
            if (!isLoading) setIsOpen((prev) => !prev);
          }}
          fullWidth
          rootClassName="w-full"
          triggerClassName="w-full"
          className="z-100"
        >
          <div ref={listRef} className="flex flex-col w-full max-h-56 overflow-y-auto gap-1">
            {isSearchable && (
              <div className="sticky top-0 bg-white pb-1">
                <SearchInput
                  ref={searchInputRef}
                  type="text"
                  name={`search-${name}`}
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
              <div className="px-3 py-2 text-sm text-gray-400">No options</div>
            ) : (
              <>
                {/* ── Select All row ─────────────────────────────── */}
                {filteredOptions.length > 0 && (
                  <>
                    <SelectAllItem
                      state={selectAllState}
                      onClick={handleSelectAll}
                      size={size}
                      maxReached={maxReached}
                    />
                    <div className="border-t border-gray-100 mx-2" />
                  </>
                )}

                {/* ── Regular options ────────────────────────────── */}
                {filteredOptions.map((option, index) => (
                  <MultipleSelectItem
                    key={index}
                    option={option}
                    value={value}
                    handleSelect={handleSelect}
                    size={size}
                  />
                ))}

                {/* Load more sentinel and loading indicator */}
                {(hasMore || isLoadingMore) && (
                  <div ref={loadMoreRef} className="py-2 flex justify-center items-center">
                    {isLoadingMore && <LoadingAnimation className="w-4 h-4 text-gray-400" />}
                  </div>
                )}
              </>
            )}
          </div>
        </Popover>

        {maxSelected !== undefined && (
          <Caption className="text-slate-400 mt-1">
            {value.length}/{maxSelected} selected
          </Caption>
        )}
        {message && <Caption className="text-slate-600 mt-1">{message}</Caption>}
        {error && <Caption className="text-red-500 mt-1">{error}</Caption>}
        {success && <Caption className="text-green-700 mt-1">{success}</Caption>}
      </div>
    </div>
  );
}

// ─── SelectItem ───────────────────────────────────────────────────────────────

type MultipleSelectItemProps<T> = {
  value: T[];
  option: SelectOption<T>;
  size?: "sm" | "md";
  handleSelect: (value: T) => void;
};

function MultipleSelectItem<T>({ handleSelect, option, size, value }: MultipleSelectItemProps<T>) {
  const hasSubMenu = !!option?.options;
  const isSelected = value.some((v) => Object.is(v, option.value));
  const [isOpen, setIsOpen] = useState(true);

  const onChecked = () => {
    if (!option?.disabled && !hasSubMenu) {
      handleSelect(option.value);
    }
  };

  return (
    <div onClick={onChecked} data-selected={isSelected}>
      <div
        className={classNames(
          "w-full px-3 py-2 text-left transition-colors rounded-md flex items-center justify-between gap-2 max-lg:min-h-touch",
          option.disabled
            ? "cursor-disabled"
            : hasSubMenu
              ? "cursor-default"
              : "hover:bg-indigo-50 cursor-pointer",
          isSelected && "bg-indigo-100 text-indigo-700",
          !isSelected && !option.disabled && "text-gray-800",
          size === "sm" ? "text-xs" : "text-sm",
          hasSubMenu && "hover:bg-gray-100 cursor-pointer",
          option.className,
        )}
        onClick={(e) => {
          if (hasSubMenu) {
            e.stopPropagation();
            setIsOpen((prev) => !prev);
          }
        }}
      >
        {/* Checkbox for leaf nodes only */}
        {!hasSubMenu && (
          <Checkbox
            disabled={option.disabled}
            checked={isSelected}
            id={option.label}
            onChecked={onChecked}
          />
        )}

        <span className={classNames("flex-1", option.disabled && !hasSubMenu && "text-gray-400")}>
          {option.label}
        </span>

        {hasSubMenu && (
          <div className="relative cursor-pointer rounded-full hover:bg-indigo-50 w-[20px] h-[20px] flex items-center justify-center max-lg:touch-hit-area">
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
          {option?.options?.map((item, index) => (
            <div key={index} className="pl-2">
              <MultipleSelectItem
                handleSelect={handleSelect}
                option={item}
                value={value}
                size={size}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
