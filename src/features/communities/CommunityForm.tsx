import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { Input } from "@/components/input/Input";
import type { FormRules } from "@/types/form";
import type { CreateCommunityRequest } from "@/types/communities";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";

interface CommunityFormProps {
  initialValues?: Partial<CreateCommunityRequest>;
  onSubmit?: (data: CreateCommunityRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export const CommunityForm = (props: CommunityFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false } = props;

  const form = useForm({
    defaultValues: {
      name: initialValues?.name ?? "",
    } satisfies CreateCommunityRequest,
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
      <fieldset disabled={isSubmitting} className="contents">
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
                  placeholder="Community name"
                  direction="row"
                  error={errorText}
                />
              )}
            </FormValidator>
          )}
        />

        <div className="flex gap-2 justify-end">
          <Button variant="outlined" onClick={onCancel} disabled={isSubmitting}>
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
      </fieldset>
    </form>
  );
};
