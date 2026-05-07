import { Input } from "./Input";
import type { InputProps } from "./types";
import { useState } from "react";

export function PasswordInput(props: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <Input
      {...props}
      type={showPassword ? "text" : "password"}
      autoComplete="current-password"
      suffixIcon={
        <span
          className={
            showPassword
              ? "i-ri-eye-line text-gray-500 cursor-pointer"
              : "i-ri-eye-close-line text-gray-500 cursor-pointer"
          }
        />
      }
      onSuffixIconClick={() => setShowPassword(!showPassword)}
    />
  );
}
