import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { InputNumber } from "@/components/input/InputNumber";
import type { FormRules } from "@/types/form";
import type { CreatePrizeConfigRequest } from "@/types/prize";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";

interface PrizeConfigFormProps {
  initialValues?: Partial<CreatePrizeConfigRequest>;
  /** Edit mode: `rank` is shown disabled because the API rejects changing it. */
  isEdit?: boolean;
  onSubmit: (data: Required<CreatePrizeConfigRequest>) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

/**
 * Rank / amount / max pairs fields for a prize config (create and edit).
 * Pitfall: on edit the caller must send only `amount` and `max_pairs`; `rank` is immutable.
 */
export const PrizeConfigForm = (props: PrizeConfigFormProps) => {
  const { initialValues, isEdit = false, onSubmit, onCancel, isSubmitting = false } = props;

  const form = useForm({
    defaultValues: {
      rank: initialValues?.rank ?? 1,
      amount: initialValues?.amount ?? 0,
      max_pairs: initialValues?.max_pairs ?? 1,
    } satisfies Required<CreatePrizeConfigRequest>,
    onSubmit: async ({ value }) => onSubmit(value),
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
        name="rank"
        validators={{
          onChange: ({ value }) => (value < 1 ? "Rank must be at least 1" : undefined),
        }}
        children={(field) => (
          <InputNumber
            name={field.name}
            label="Rank"
            direction="row"
            value={field.state.value}
            onChange={field.handleChange}
            disabled={isEdit}
            error={field.state.meta.errors[0]}
          />
        )}
      />

      <form.Field
        name="amount"
        validators={{ onChange: (e) => validator(e.value.toString(), ["required"]) }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <InputNumber
                name={field.name}
                label="Amount (IDR)"
                direction="row"
                value={field.state.value}
                onChange={field.handleChange}
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="max_pairs"
        validators={{
          onChange: ({ value }) => (value < 1 ? "Max pairs must be at least 1" : undefined),
        }}
        children={(field) => (
          <InputNumber
            name={field.name}
            label="Max pairs"
            direction="row"
            value={field.state.value}
            onChange={field.handleChange}
            error={field.state.meta.errors[0]}
          />
        )}
      />

      <div className="flex gap-2 justify-end">
        <Button variant="outlined" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <form.Subscribe
          selector={(state) => state.canSubmit}
          children={(canSubmit) => (
            <Button type="submit" disabled={!canSubmit} isLoading={isSubmitting}>
              Save
            </Button>
          )}
        />
      </div>
    </form>
  );
};
