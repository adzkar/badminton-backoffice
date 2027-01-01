import { useId } from "react";
import { Button } from "@/components/button/Button";
import { InstructionBox } from "@/components/instructionBox/InstructionBox";
import FormValidator from "@/components/form/FormValidator";
import { Input } from "@/components/input/Input";
import { InputNumber } from "@/components/input/InputNumber";
import type { FormRules } from "@/types/form";
import type { CreateRoundRequest, UpdateRoundRequest } from "@/types/rounds";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";
import { useMessages } from "@/i18n/locale";
import { rounds } from "@/i18n/messages/rounds";

type RoundFormValues = CreateRoundRequest & Partial<UpdateRoundRequest>;

interface RoundFormProps {
  initialValues?: Partial<RoundFormValues>;
  onSubmit?: (data: RoundFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export const RoundForm = (props: RoundFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false } = props;

  const t = useMessages(rounds);

  const orderHelpId = useId();
  const form = useForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      sequence: initialValues?.sequence ?? 1,
    } satisfies RoundFormValues,
    onSubmit: async ({ value }) => {
      onSubmit?.(value);
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="flex flex-col gap-4"
    >
      <form.Field
        name="name"
        validators={{ onChange: (e) => validator(e.value, ["required"]) }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <Input
                name={field.name}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                label={t.form.name}
                placeholder={t.form.namePlaceholder}
                direction="row"
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <InstructionBox
        id={orderHelpId}
        sections={[{ title: t.form.orderHelpTitle, body: t.form.orderHelp }]}
      />
      <form.Field
        name="sequence"
        children={(field) => (
          <InputNumber
            name={field.name}
            value={field.state.value}
            onChange={(value) => field.handleChange(value)}
            label={t.form.order}
            placeholder={t.form.orderPlaceholder}
            direction="row"
            inputAttributes={{ "aria-describedby": orderHelpId }}
          />
        )}
      />

      <div className="flex gap-2 justify-end">
        <Button variant="outlined" onClick={onCancel} isLoading={isSubmitting}>
          {t.cancel}
        </Button>
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
          children={([canSubmit, isSubmittingState]) => (
            <Button
              type="submit"
              disabled={!canSubmit}
              isLoading={(isSubmittingState as boolean) || isSubmitting}
            >
              {t.save}
            </Button>
          )}
        />
      </div>
    </form>
  );
};
