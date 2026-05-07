import { forwardRef } from "react";
import { Input } from "./Input";
import type { InputProps } from "./types";

interface SearchInputProps extends InputProps {
  onClear?: () => void;
}

const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput(props, ref) {
    return (
      <Input
        {...props}
        ref={ref}
        prefixIcon={<span className="i-ri-search-line" />}
        isLoading={props.isLoading}
        suffixIcon={props.onClear && props.value ? <span className="i-ri-close-line" /> : undefined}
        onSuffixIconClick={props.onClear}
        placeholder={props.placeholder || "Search"}
      />
    );
  },
);

export { SearchInput };
