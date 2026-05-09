import { forwardRef } from "react";
import { Input } from "./Input";
import type { InputProps } from "./types";
import { Icon } from "@iconify/react";

interface SearchInputProps extends InputProps {
  onClear?: () => void;
}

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
