import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { Input } from "@/components/input/Input";
import { Select } from "@/components/input/Select";
import type { FormRules } from "@/types/form";
import type { CreateUserRequest, UpdateUserRequest } from "@/types/users";
import type { Role } from "@/types/roles";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";
import { useGetRoles } from "@/services/roles";
import { useGetTournaments } from "@/services/tournaments";
import { Checkbox } from "@/components/input/Checkbox";

interface UsersFormProps {
  initialValues?: Partial<CreateUserRequest>;
  onSubmit?: (data: CreateUserRequest | UpdateUserRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  isUpdate?: boolean;
}

export const UsersForm = (props: UsersFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false, isUpdate = false } = props;

  const { data: rolesData } = useGetRoles();
  const { data: tournamentsData } = useGetTournaments({ page_size: 50 });

  const roleOptions: { label: string; value: number }[] =
    rolesData?.data.items.map((role: Role) => ({
      label: role.name,
      value: role.id,
    })) ?? [];

  const tournamentOptions: { label: string; value: string }[] =
    tournamentsData?.data.items.map((tournament) => ({
      label: tournament.name,
      value: tournament.id,
    })) ?? [];

  const form = useForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      email: initialValues?.email ?? "",
      password: initialValues?.password ?? "",
      role_id: initialValues?.role_id ?? 1,
      tournament_ids: initialValues?.tournament_ids ?? [],
    } satisfies CreateUserRequest,
    onSubmit: async ({ value }) => {
      const submitData = isUpdate ? { ...value, password: value.password || undefined } : value;
      onSubmit?.(submitData);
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
                placeholder="User name"
                direction="row"
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="email"
        validators={{
          onChange: (e) => validator(e.value, ["required", "invalidEmail"]),
        }}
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
                label="Email"
                placeholder="user@example.com"
                direction="row"
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      {!isUpdate && (
        <form.Field
          name="password"
          validators={{
            onChange: (e) => validator(e.value, ["required", "minLength"]),
          }}
          children={(field) => (
            <FormValidator
              validationKey={field.state.meta.errors.join(",") as FormRules}
              fieldAPI={field}
            >
              {(errorText) => (
                <Input
                  name={field.name}
                  type="password"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  label="Password"
                  placeholder="Enter password"
                  direction="row"
                  error={errorText}
                />
              )}
            </FormValidator>
          )}
        />
      )}

      <form.Field
        name="role_id"
        validators={{
          onChange: (e) => validator(String(e.value), ["required"]),
        }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <Select
                name={field.name}
                value={field.state.value}
                options={roleOptions}
                onChange={(value) => field.handleChange(value)}
                label="Role"
                direction="row"
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field name="tournament_ids">
        {(field) => (
          <div>
            <label className="block text-sm font-medium mb-2">Tournaments</label>
            <div className="space-y-2 max-h-40 overflow-y-auto border rounded-md p-3">
              {tournamentOptions.map((tournament) => (
                <div key={tournament.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`tournament-${tournament.value}`}
                    checked={field.state.value.includes(tournament.value)}
                    onChecked={(checked: boolean) => {
                      if (checked) {
                        field.handleChange([...field.state.value, tournament.value]);
                      } else {
                        field.handleChange(
                          field.state.value.filter((id) => id !== tournament.value),
                        );
                      }
                    }}
                  />
                  <label
                    htmlFor={`tournament-${tournament.value}`}
                    className="text-sm cursor-pointer"
                  >
                    {tournament.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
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
              {isUpdate ? "Update" : "Create"}
            </Button>
          )}
        />
      </div>
    </form>
  );
};
