import type { PasswordRules } from "../../types/form";
import { useMemo } from "react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { PasswordInput } from "../input/PasswordInput";
import { PASSWORD_LEN_MIN } from "../../constants/user";

/**
 * `PasswordInput` plus the password-rule error text, for TanStack Form. `validationKey` is the
 * failing rule from `passwordValidator()` (`src/utils/form.ts`). Its minimum length message uses
 * `PASSWORD_LEN_MIN` (`src/constants/user.ts`).
 */
export function PasswordFormValidator(props: {
  validationKey: PasswordRules;
  fieldAPI: AnyFieldApi;
  name: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const { validationKey, fieldAPI, name, value, onChange } = props;

  const errorText: string = useMemo(() => {
    if (fieldAPI.state.meta.isTouched && !fieldAPI.state.meta.isValid) {
      const ruleCheckers: Record<PasswordRules, string> = {
        required: "Password is required",
        minLength: `Password must be at least ${PASSWORD_LEN_MIN} characters`,
        containLetter: "Password must contain at least one letter",
        containLowercase: "Password must contain both uppercase and lowercase letters",
        containUppercase: "Password must contain both uppercase and lowercase letters",
        containNumber: "Password must contain at least one number",
        containSpecialCharacter: "Password must contain at least one special character",
      };
      return ruleCheckers[validationKey];
    }

    return "";
  }, [fieldAPI.state.meta.isTouched, fieldAPI.state.meta.isValid, validationKey]);

  return (
    <PasswordInput
      label={"Password"}
      placeholder={"Enter your password"}
      name={name}
      type="password"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required
      error={errorText}
    />
  );
}
