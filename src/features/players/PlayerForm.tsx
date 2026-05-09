import { useMemo } from "react";
import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { Input } from "@/components/input/Input";
import { Select } from "@/components/input/Select";
import type { SelectOption } from "@/components/input/types";
import type { FormRules } from "@/types/form";
import type { CreatePlayerRequest } from "@/types/players";
import type { Community } from "@/types/communities";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";

interface PlayerFormProps {
  initialValues?: Partial<CreatePlayerRequest>;
  onSubmit?: (data: CreatePlayerRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  communities: Community[];
}

export const PlayerForm = (props: PlayerFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false, communities } = props;

  const communityOptions: SelectOption<string>[] = useMemo(() => {
    return communities.map((community) => ({
      label: community.name,
      value: community.id,
    }));
  }, [communities]);

  const form = useForm({
    defaultValues: {
      community_id: initialValues?.community_id ?? "",
      name: initialValues?.name ?? "",
      phone: initialValues?.phone ?? "",
    } satisfies CreatePlayerRequest,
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
        name="community_id"
        validators={{ onChange: (e) => validator(e.value, ["required"]) }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <Select
                name={field.name}
                value={field.state.value}
                options={communityOptions}
                onChange={(value) => field.handleChange(value)}
                label="Community"
                placeholder="Select a community"
                direction="row"
                error={errorText}
                isSearchable
              />
            )}
          </FormValidator>
        )}
      />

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
                placeholder="Player name"
                direction="row"
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="phone"
        children={(field) => (
          <Input
            name={field.name}
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
            label="Phone"
            placeholder="Phone number (optional)"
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
