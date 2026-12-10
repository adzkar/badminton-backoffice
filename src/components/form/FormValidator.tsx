import { useMemo } from "react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { FormRules, FormRulesOptions } from "@/types/form";

interface FormValidatorProps {
  validationKey: FormRules;
  children: (errorText: string) => React.ReactNode;
  fieldAPI: AnyFieldApi;
  options?: FormRulesOptions;
}

/**
 * Shows the error message for one TanStack Form field. Render it inside `form.Field` and
 * use the render prop to place the text, e.g. as an `Input`'s `error`. The message appears
 * only after the field is touched and invalid. Pair it with `validator()` from
 * `src/utils/form.ts`; rules like `minLength` also need `options={{ minLength }}`
 * here and in the `validator()` call.
 *
 * @example
 * <FormValidator validationKey="required" fieldAPI={field}>
 *   {(error) => <Input name="name" value={field.state.value} error={error} onChange={...} />}
 * </FormValidator>
 */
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
