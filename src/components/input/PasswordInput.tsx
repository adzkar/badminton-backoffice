import { Input } from "./Input";
import type { InputProps } from "./types";
import { useState } from "react";
import { Icon } from "@iconify/react";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

type PasswordInputProps = Omit<InputProps, "type" | "suffixIcon" | "onSuffixIconClick">;

/**
 * Password `Input` with a show/hide toggle. Takes the same props as `Input` except `type` and the
 * suffix icon props, which it owns. `autoComplete` defaults to `current-password`; pass
 * `new-password` on create/reset forms. The visibility state is local, so it resets to hidden when
 * the field unmounts (for example when its dialog closes).
 *
 * The toggle is a real `<button>` (keyboard reachable, localized `aria-label`, `aria-pressed`).
 * Its click bubbles to the suffix wrapper in `Input`, which owns the handler and the touch hit area.
 *
 * @example
 * <PasswordInput name="password" label="Password" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="new-password" />
 */
export function PasswordInput({
  autoComplete = "current-password",
  disabled,
  ...props
}: PasswordInputProps) {
  const t = useMessages(common);
  const [showPassword, setShowPassword] = useState(false);
  return (
    <Input
      {...props}
      disabled={disabled}
      type={showPassword ? "text" : "password"}
      autoComplete={autoComplete}
      suffixIcon={
        <button
          type="button"
          disabled={disabled}
          aria-label={showPassword ? t.hidePassword : t.showPassword}
          aria-pressed={showPassword}
          className="inline-flex items-center justify-center rounded-sm"
        >
          <Icon icon={showPassword ? "ri:eye-line" : "ri:eye-close-line"} aria-hidden="true" />
        </button>
      }
      onSuffixIconClick={() => setShowPassword((shown) => !shown)}
    />
  );
}
