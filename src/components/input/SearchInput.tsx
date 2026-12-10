import { forwardRef } from "react";
import { Input } from "./Input";
import type { InputProps } from "./types";
import { Icon } from "@iconify/react";

interface SearchInputProps extends InputProps {
  onClear?: () => void;
}

/**
 * `Input` with a search icon and the default placeholder "Search". Pass `onClear` to show a clear
 * button once there is a value. Debounce the value with `useDebounce` before querying the API.
 */
const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput(props, ref) {
    return (
      <Input
        {...props}
        ref={ref}
        prefixIcon={<Icon icon="lucide:search" />}
        isLoading={props.isLoading}
        suffixIcon={props.onClear && props.value ? <Icon icon="lucide:x" /> : undefined}
        onSuffixIconClick={props.onClear}
        placeholder={props.placeholder || "Search"}
      />
    );
  },
);

export { SearchInput };
