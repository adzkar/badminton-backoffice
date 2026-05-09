import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { Input } from "@/components/input/Input";
import type { FormRules } from "@/types/form";
import type { CreateCourtRequest, UpdateCourtRequest } from "@/types/courts";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";

type CourtFormValues = CreateCourtRequest & Partial<UpdateCourtRequest>;

interface CourtFormProps {
  initialValues?: Partial<CourtFormValues>;
  onSubmit?: (data: CourtFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export const CourtForm = (props: CourtFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false } = props;

  const form = useForm({
    defaultValues: {
      name: initialValues?.name ?? "",
    } satisfies CourtFormValues,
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
                placeholder="Court name"
                direction="row"
                error={errorText}
              />
            )}
          </FormValidator>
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
