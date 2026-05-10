import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { DatePicker } from "@/components/input/DatePicker";
import { Input } from "@/components/input/Input";
import { InputNumber } from "@/components/input/InputNumber";
import { Select } from "@/components/input/Select";
import type { FormRules } from "@/types/form";
import type { TournamentRequest, TournamentStatus } from "@/types/tournaments";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";

interface TournamentFormProps {
  initialValues?: Partial<TournamentRequest>;
  onSubmit?: (data: TournamentRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const STATUS_OPTIONS: { label: string; value: TournamentStatus }[] = [
  { label: "Draft", value: "draft" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export const TournamentForm = (props: TournamentFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false } = props;

  const form = useForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      started_at: initialValues?.started_at ?? "",
      ended_at: initialValues?.ended_at ?? "",
      registration_fee: initialValues?.registration_fee ?? 0,
      shuttle_deposit: initialValues?.shuttle_deposit ?? 0,
      shuttle_price: initialValues?.shuttle_price ?? 0,
      status: initialValues?.status ?? "draft",
    } satisfies TournamentRequest,
    onSubmit: async ({ value }) => {
      onSubmit?.(value);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    form.handleSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
                placeholder="Tournament name"
                direction="row"
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="started_at"
        validators={{ onChange: (e) => validator(e.value, ["required"]) }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <DatePicker
                name={field.name}
                value={field.state.value ? new Date(field.state.value) : null}
                onChange={(date) => field.handleChange(date ? date.toISOString() : "")}
                label="Start Date"
                placeholder="Choose start date"
                direction="row"
                isClearable
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="ended_at"
        validators={{ onChange: (e) => validator(e.value, ["required"]) }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <DatePicker
                name={field.name}
                value={field.state.value ? new Date(field.state.value) : null}
                onChange={(date) => field.handleChange(date ? date.toISOString() : "")}
                label="End Date"
                placeholder="Choose end date"
                direction="row"
                isClearable
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="registration_fee"
        validators={{
          onChange: (e) => validator(String(e.value), ["required"]),
        }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <InputNumber
                name={field.name}
                value={field.state.value ?? 0}
                onChange={(value) => field.handleChange(value)}
                label="Registration Fee"
                placeholder="0"
                direction="row"
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="shuttle_deposit"
        validators={{
          onChange: (e) => validator(String(e.value), ["required"]),
        }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <InputNumber
                name={field.name}
                value={field.state.value ?? 0}
                onChange={(value) => field.handleChange(value)}
                label="Shuttle Deposit"
                placeholder="0"
                direction="row"
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="shuttle_price"
        validators={{
          onChange: (e) => validator(String(e.value), ["required"]),
        }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <InputNumber
                name={field.name}
                value={field.state.value ?? 0}
                onChange={(value) => field.handleChange(value)}
                label="Shuttle Price"
                placeholder="0"
                direction="row"
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field name="status">
        {(field) => (
          <Select
            name={field.name}
            value={field.state.value}
            options={STATUS_OPTIONS}
            onChange={(value) => field.handleChange(value)}
            label="Status"
            direction="row"
          />
        )}
      </form.Field>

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
