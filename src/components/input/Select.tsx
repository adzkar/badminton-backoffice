import classNames from "classnames";
import {
  useLayoutEffect,
  useId,
  useState,
  useEffect,
  useRef,
  memo,
  useMemo,
  useCallback,
} from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { Popover } from "@/components/popover/Popover";
import type { SelectOption, SelectProps } from "./types";
import { SearchInput } from "./SearchInput";
import { filterTree, flatten } from "@/utils/array";
import { Caption } from "@/components/text/Caption";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

interface SelectTriggerProps {
  name: string;
  attributes: React.ButtonHTMLAttributes<HTMLButtonElement> & { ref: React.Ref<HTMLButtonElement> };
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
  valueId: string;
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
    valueId,
  } = props;

  return (
    <button
      type="button"
      id={name}
      {...props.attributes}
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
          id={valueId}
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
 * Arrow keys move the active option, Enter selects and Escape returns to the trigger.
 * The trigger exposes the label plus the selected value as its accessible name.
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

  const t = useMessages(common);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const triggerId = `select-${name}-${uid}`;
  const labelId = `label-${uid}`;
  const valueId = `${triggerId}-value`;
  const listId = `list-${uid}`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState<string>();
  const accessibleName = typeof label === "string" ? label : placeholder || name;
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const flattenOptions = useMemo(() => {
    return flatten(options, (item) => item.options);
  }, [options]);
  // Clearing a remote search can put the chosen value outside the loaded pages.
  const [lastChoice, setLastChoice] = useState<SelectOption<T>>();
  const selectedOption =
    flattenOptions.find((opt) => Object.is(opt.value, value)) ??
    (onSearch && lastChoice && Object.is(lastChoice.value, value) ? lastChoice : undefined);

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

  const handleSelect = (option: SelectOption<T>) => {
    triggerRef.current?.focus();
    if (onSearch) setLastChoice(option);
    onChange(option.value);
    setIsOpen(false);
    setActive(undefined);
    if (searchQuery) handleSearchChange("");
  };

  const handleSearchChange = (value: string) => {
    setActive(undefined);
    setSearchQuery(value);
    onSearch?.(value);
  };

  useLayoutEffect(() => {
    if (isOpen && isSearchable && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen, isSearchable]);

  const enabledRows = () =>
    Array.from(
      listRef.current?.querySelectorAll<HTMLElement>(
        '[role="option"]:not([aria-disabled="true"])',
      ) ?? [],
    ).filter((row) => row.getClientRects().length);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const rows = enabledRows();
    const current = rows.find((row) => row.id === active);
    const next = current ?? rows.find((row) => row.ariaSelected === "true") ?? rows[0];
    setActive(next?.id);
    if (!current) next?.scrollIntoView({ block: "nearest" });
  }, [filteredOptions, isOpen, active]);

  const handleKey = (event: React.KeyboardEvent) => {
    if (disabled || event.nativeEvent.isComposing) return;
    const key = event.key;
    const arrow = key === "ArrowDown" || key === "ArrowUp";
    if (!isOpen) {
      if (arrow && !isLoading) {
        event.preventDefault();
        setIsOpen(true);
      }
      return;
    }
    if (key === "Tab") {
      triggerRef.current?.focus();
      setIsOpen(false);
      return;
    }
    const choose = key === "Enter" || (key === " " && !isSearchable);
    if (!arrow && !choose && (isSearchable || (key !== "Home" && key !== "End"))) return;
    event.preventDefault();
    if (isLoading) return;
    const rows = enabledRows();
    const index = rows.findIndex((row) => row.id === active);
    if (choose) return rows[index]?.click();
    const target =
      key === "Home" ? 0 : key === "End" ? rows.length - 1 : index + (key === "ArrowDown" ? 1 : -1);
    if (target === rows.length && hasMore && !isLoadingMore) onLoadMore?.();
    const next = rows[target];
    if (next) {
      setActive(next.id);
      next.scrollIntoView({ block: "nearest" });
    }
  };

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
    if (!isOpen || !onLoadMore || !loadMoreRef.current) return;

    const observer = new IntersectionObserver(handleIntersection, {
      root: listRef.current,
      rootMargin: "0px 0px 50px 0px",
      threshold: 0,
    });

    observer.observe(loadMoreRef.current);

    return () => observer.disconnect();
  }, [handleIntersection, onLoadMore, isOpen, hasMore, filteredOptions.length]);

  const displayPlaceholder = placeholder || t.selectValue;

  return (
    <div
      className={classNames(
        "flex w-full",
        direction === "row" ? "flex-row gap-4" : "flex-col",
        className,
      )}
    >
      {label ? (
        <label
          htmlFor={triggerId}
          id={labelId}
          className={classNames(
            "block text-secondary",
            direction === "row" ? "flex items-center flex-shrink-0 text-sm w-32" : "text-xs mb-1",
            size === "md" && direction === "row" && "h-9.5",
            size === "sm" && direction === "row" && "h-8.5",
          )}
        >
          {required && (
            <span aria-hidden="true" className="text-error mr-1">
              *
            </span>
          )}
          {label}
        </label>
      ) : (
        <span id={labelId} className="sr-only">
          {accessibleName}
        </span>
      )}
      <div
        onKeyDown={handleKey}
        className={classNames("min-w-0", direction === "row" ? "flex-1" : "")}
      >
        <Popover
          id={triggerId}
          listbox
          trigger={
            <SelectTrigger
              name={triggerId}
              attributes={{
                ref: triggerRef,
                role: "combobox",
                "aria-labelledby": `${labelId} ${valueId}`,
                "aria-required": required,
                "aria-expanded": isOpen,
                "aria-controls": isOpen ? listId : undefined,
                "aria-activedescendant": isOpen && !isSearchable ? active : undefined,
              }}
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
              valueId={valueId}
            />
          }
          position="bottom"
          isOpen={isOpen && !disabled}
          onOpenChange={(open) => {
            if (open && (disabled || isLoading)) return;
            setIsOpen(open);
            if (!open) setActive(undefined);
            else triggerRef.current?.focus();
          }}
          rootClassName="w-full"
          triggerClassName="w-full"
          fullWidth
          className="z-100"
        >
          <div>
            {isSearchable && (
              <div className="sticky top-0 bg-secondary pb-1">
                <SearchInput
                  ref={searchInputRef}
                  type="text"
                  name={`search-${uid}`}
                  inputAttributes={{
                    role: "combobox",
                    "aria-label": t.search(accessibleName),
                    "aria-controls": listId,
                    "aria-expanded": true,
                    "aria-autocomplete": "list",
                    "aria-activedescendant": active,
                  }}
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder={t.find}
                  className=""
                  onClick={(e) => e.stopPropagation()}
                  isLoading={isLoading}
                  onClear={() => handleSearchChange("")}
                />
              </div>
            )}
            <div
              ref={listRef}
              role="listbox"
              id={listId}
              aria-label={accessibleName}
              className="flex flex-col w-full max-h-56 overflow-y-auto gap-1"
            >
              {filteredOptions.length === 0 && !isLoading ? (
                <div className="px-3 py-2 text-sm text-muted">{t.noOptions}</div>
              ) : (
                <>
                  {filteredOptions.map((option, index) => {
                    return (
                      <SelectItem
                        key={index}
                        id={`${listId}-${index}`}
                        active={active}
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
  id: string;
  active?: string;
  value: T | undefined;
  option: SelectOption<T>;
  size?: "sm" | "md";
  handleSelect: (option: SelectOption<T>) => void;
};

function SelectItem<T>(props: SelectItemProps<T>) {
  const { id, active, handleSelect, option, size, value } = props;

  const hasSubMenu = !!option?.options;
  const isSelected = Object.is(option.value, value);

  const [isOpen, setIsOpen] = useState(true);

  return (
    <div>
      <div
        role="option"
        id={id}
        aria-selected={isSelected}
        aria-disabled={option.disabled}
        className={classNames(
          active === id && "ring-2 ring-inset ring-accent",
          "w-full px-3 py-2 text-left transition-colors rounded-md flex items-center justify-between max-lg:min-h-touch",
          option.disabled ? "cursor-not-allowed" : "hover:bg-tertiary cursor-pointer",
          isSelected && "bg-accent/10 text-accent",
          !isSelected && !option.disabled && "text-primary",
          size === "sm" ? "text-xs" : "text-sm",
          hasSubMenu && "hover:bg-tertiary cursor-pointer",
          option.className,
        )}
        onClick={() => {
          if (!option.disabled) handleSelect(option);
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
                <SelectItem
                  id={`${id}-${index}`}
                  active={active}
                  handleSelect={handleSelect}
                  option={item}
                  value={value}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
