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

type PhaseFormValues = CreatePhaseRequest & Partial<UpdatePhaseRequest>;

interface PhaseFormProps {
  initialValues?: Partial<PhaseFormValues>;
  onSubmit?: (data: PhaseFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const phaseTypeOptions: SelectOption<PhaseType>[] = [
  { value: "group", label: "Group" },
  { value: "knockout", label: "Knockout" },
  { value: "playoff", label: "Playoff" },
];

export const PhaseForm = (props: PhaseFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false } = props;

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
                label="Name"
                placeholder="Phase name"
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
            label="Phase Type"
            placeholder="Select phase type"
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
            label="Sequence"
            placeholder="Sequence order"
            direction="row"
          />
        )}
      />

      <div className="flex gap-2 justify-end">
        <Button variant="outlined" onClick={onCancel} isLoading={isSubmitting}>
          Cancel
        </Button>
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
          children={([canSubmit, isSubmittingState]) => (
            <Button
              type="submit"
              disabled={!canSubmit}
              isLoading={(isSubmittingState as boolean) || isSubmitting}
            >
              Save
            </Button>
          )}
        />
      </div>
    </form>
  );
};
