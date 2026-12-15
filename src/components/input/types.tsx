import type {
  ChangeEvent,
  HTMLInputTypeAttribute,
  ReactNode,
  MouseEvent,
  JSX,
  HTMLAttributes,
} from "react";

export interface InputProps {
  inputAttributes?: Pick<
    HTMLAttributes<HTMLInputElement>,
    | "role"
    | "aria-label"
    | "aria-controls"
    | "aria-expanded"
    | "aria-activedescendant"
    | "aria-autocomplete"
    | "aria-describedby"
    | "aria-invalid"
  >;
  label?: string;
  placeholder?: string;
  name: string;
  type?: HTMLInputTypeAttribute;
  /** Virtual keyboard hint, e.g. `"numeric"` for scores. */
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onClick?: (e: MouseEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  isLoading?: boolean;
  autoComplete?: string;
  required?: boolean;
  message?: string;
  error?: string;
  success?: string;
  prefixIcon?: ReactNode;
  suffixIcon?: ReactNode;
  onSuffixIconClick?: () => void;
  onPrefixIconClick?: () => void;
  wrapperClassName?: string;
  className?: string;
  direction?: "row" | "column";
  step?: string | number | undefined;
}

export interface SelectOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
  options?: SelectOption<T>[];
  className?: string;
  icon?: JSX.Element;
}

export interface RadioOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
  options?: RadioOption<T>[];
  className?: string;
  icon?: JSX.Element;
  tooltip?: string;
}

export interface SelectProps<T = string> {
  label?: ReactNode;
  placeholder?: string;
  name: string;
  value: T | undefined;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
  isLoading?: boolean;
  required?: boolean;
  message?: string;
  error?: string;
  success?: string;
  prefixIcon?: ReactNode;
  onPrefixIconClick?: () => void;
  className?: string;
  direction?: "row" | "column";
  isSearchable?: boolean;
  onSearch?: (value: string) => void;
  size?: "sm" | "md";
  /** Callback when user scrolls to bottom - for infinite scroll */
  onLoadMore?: () => void;
  /** Whether there are more items to load - for infinite scroll */
  hasMore?: boolean;
  /** Loading state for next page - for infinite scroll */
  isLoadingMore?: boolean;
}

export interface TextAreaInputProps {
  label?: string;
  placeholder?: string;
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  disabled?: boolean;
  isLoading?: boolean;
  autoComplete?: string;
  required?: boolean;
  message?: string;
  error?: string;
  success?: string;
  prefixIcon?: ReactNode;
  suffixIcon?: ReactNode;
  className?: string;
  direction?: "row" | "column";
  rows?: number;
  maxRows?: number;
}

export interface DateRangePickerProps {
  onDateRangeChange: (range: DateRangeType) => void;
  startDate: Date | null;
  endDate: Date | null;
  placeholder?: string;
  className?: string;
  maxDate?: Date;
  minDate?: Date;
  name: string;
  isClearable?: boolean;
  disabled?: boolean;
  error?: string;
  label?: ReactNode;
  direction?: "row" | "column";
  size?: "sm" | "md";
  required?: boolean;
  message?: string;
  success?: string;
  dateClassName?: (date: Date) => string;
  showedMonth?: Date;
  onShowedMonthChange?: (value: Date) => void;
}

export interface DateRangeType {
  startDate: Date | null;
  endDate: Date | null;
}

export interface DatePickerProps {
  className?: string;
  triggerClassName?: string;
  placeholder?: string;
  maxDate?: Date | null;
  minDate?: Date | null;
  name: string;
  value: Date | null;
  onChange: (value: Date | null) => void;
  isClearable?: boolean;
  disabled?: boolean;
  error?: string;
  label?: ReactNode;
  direction?: "row" | "column";
  size?: "sm" | "md";
  required?: boolean;
  message?: string;
  dateClassName?: (date: Date) => string;
  showedMonth?: Date;
  onShowedMonthChange?: (value: Date) => void;
  success?: string;
  prefixIcon?: ReactNode;
  suffixIcon?: ReactNode;
}

export interface MultipleSelectProps<T = string> {
  label?: ReactNode;
  placeholder?: string;
  name: string;
  value: T[];
  options: SelectOption<T>[];
  onChange: (value: T[]) => void;
  disabled?: boolean;
  isLoading?: boolean;
  required?: boolean;
  message?: string;
  error?: string;
  success?: string;
  prefixIcon?: ReactNode;
  onPrefixIconClick?: () => void;
  className?: string;
  direction?: "row" | "column";
  isSearchable?: boolean;
  onSearch?: (value: string) => void;
  size?: "sm" | "md";
  maxSelected?: number;
  /** Callback when user scrolls to bottom - for infinite scroll */
  onLoadMore?: () => void;
  /** Whether there are more items to load - for infinite scroll */
  hasMore?: boolean;
  /** Loading state for next page - for infinite scroll */
  isLoadingMore?: boolean;
}

export interface TimePickerProps {
  name: string;
  label?: string;
  value: string; // "HH:mm"
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  message?: string;
  minuteStep?: 1 | 5 | 10 | 15;
  direction?: "row" | "column";
  size?: "sm" | "md";
  className?: string;
}

export interface DateTimePickerProps {
  className?: string;
  triggerClassName?: string;
  placeholder?: string;
  maxDate?: Date | null;
  minDate?: Date | null;
  name: string;
  value: Date | null;
  onChange: (value: Date | null) => void;
  isClearable?: boolean;
  disabled?: boolean;
  error?: string;
  label?: ReactNode;
  direction?: "row" | "column";
  size?: "sm" | "md";
  required?: boolean;
  message?: string;
  success?: string;
  prefixIcon?: ReactNode;
  suffixIcon?: ReactNode;
  minuteStep?: 1 | 5 | 10 | 15;
}

export type SegmentedControlSize = "sm" | "md" | "lg";

export interface SegmentedControlOption<T extends string | number> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string | number> {
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: SegmentedControlOption<T>[];
  label?: string;
  className?: string;
  direction?: "row" | "column";
  disabled?: boolean;
  size?: SegmentedControlSize;
}

export interface InputNumberProps extends Omit<InputProps, "value" | "onChange" | "type" | "step"> {
  value: number;
  onChange: (value: number) => void;
}

export interface RadioProps {
  label?: string;
  name: string;
  value: string;
  options: RadioOption<string>[];
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  direction?: "row" | "column";
  optionDirection?: "row" | "column";
  required?: boolean;
}
