import { useMemo } from "react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { FormRules, FormRulesOptions } from "@/types/form";

interface FormValidatorProps {
  validationKey: FormRules;
  children: (errorText: string) => React.ReactNode;
  fieldAPI: AnyFieldApi;
  options?: FormRulesOptions;
}

function FormValidator({ validationKey, children, fieldAPI, options }: FormValidatorProps) {
  const errorText: string = useMemo(() => {
    // invalid validation
    if (fieldAPI.state.meta.isTouched && !fieldAPI.state.meta.isValid) {
      const ruleCheckers: Record<FormRules, string> = {
        required: "This field is required",
        minLength: `Must be at least ${options?.minLength} characters`,
        maxLength: `Must be no more than ${options?.maxLength} characters`,
        containsUrl: "URLs are not allowed",
        containsHtmlOrScript: "HTML or script content is not allowed",
        containsSuspiciousPattern: "Contains suspicious patterns",
        containsDisallowedCharacters: "Contains disallowed characters",
        invalidEmail: "Please enter a valid email address",
      };

      if (ruleCheckers[validationKey as FormRules] !== undefined) {
        return ruleCheckers[validationKey as FormRules];
      }

      return validationKey;
    }

    return "";
  }, [fieldAPI.state.meta.isTouched, fieldAPI.state.meta.isValid, validationKey, options]);

  return <>{children(errorText)}</>;
}

export default FormValidator;
