import { useMemo } from "react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { FormRules, FormRulesOptions } from "@/types/form";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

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
  const t = useMessages(common).validation;
  const errorText: string = useMemo(() => {
    // invalid validation
    if (fieldAPI.state.meta.isTouched && !fieldAPI.state.meta.isValid) {
      const ruleCheckers: Record<FormRules, string> = {
        ...t,
        minLength: t.minLength(options?.minLength),
        maxLength: t.maxLength(options?.maxLength),
      };

      if (ruleCheckers[validationKey as FormRules] !== undefined) {
        return ruleCheckers[validationKey as FormRules];
      }

      return validationKey;
    }

    return "";
  }, [fieldAPI.state.meta.isTouched, fieldAPI.state.meta.isValid, validationKey, options, t]);

  return <>{children(errorText)}</>;
}

export default FormValidator;
