import { Input } from "./Input";
import type { InputProps } from "./types";
import { useState } from "react";
import { Icon } from "@iconify/react";

/** Password `Input` with a show/hide toggle. Takes the same props as `Input`. */
export function PasswordInput(props: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <Input
      {...props}
      type={showPassword ? "text" : "password"}
      autoComplete="current-password"
      suffixIcon={
        <Icon
          icon={showPassword ? "ri:eye-line" : "ri:eye-close-line"}
          className="text-gray-500 cursor-pointer"
        />
      }
      onSuffixIconClick={() => setShowPassword(!showPassword)}
    />
  );
}
