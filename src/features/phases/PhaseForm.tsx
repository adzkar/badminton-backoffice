import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { Input } from "@/components/input/Input";
import { InputNumber } from "@/components/input/InputNumber";
import { Select } from "@/components/input/Select";
import type { FormRules } from "@/types/form";
import type { CreatePhaseRequest, UpdatePhaseRequest, PhaseType } from "@/types/phases";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";
import type { SelectOption } from "@/components/input/types";
import { useMessages } from "@/i18n/locale";
import { phases } from "@/i18n/messages/phases";

type PhaseFormValues = CreatePhaseRequest & Partial<UpdatePhaseRequest>;

interface PhaseFormProps {
  initialValues?: Partial<PhaseFormValues>;
  onSubmit?: (data: PhaseFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const PHASE_TYPES: PhaseType[] = ["group", "knockout", "playoff"];

export const PhaseForm = (props: PhaseFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false } = props;

  const t = useMessages(phases);
  const phaseTypeOptions: SelectOption<PhaseType>[] = PHASE_TYPES.map((value) => ({
    value,
    label: t.types[value],
  }));

  const form = useForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      phase_type: initialValues?.phase_type ?? "group",
      sequence: initialValues?.sequence ?? 1,
    } satisfies PhaseFormValues,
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

      <form.Field
        name="phase_type"
        children={(field) => (
          <Select<PhaseType>
            name={field.name}
            value={field.state.value}
            onChange={(value) => field.handleChange(value)}
            options={phaseTypeOptions}
            label={t.form.type}
            placeholder={t.form.typePlaceholder}
            direction="row"
          />
        )}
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
