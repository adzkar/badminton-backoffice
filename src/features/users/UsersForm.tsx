import { useState } from "react";
import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { Input } from "@/components/input/Input";
import { PasswordInput } from "@/components/input/PasswordInput";
import { Select } from "@/components/input/Select";
import { PASSWORD_LEN_MIN } from "@/constants/user";
import type { FormRules } from "@/types/form";
import type { CreateUserRequest, UpdateUserRequest } from "@/types/users";
import type { Role } from "@/types/roles";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";
import { useGetRoles } from "@/services/roles";
import { useTournamentsInfinite } from "@/services/tournaments/useTournamentsInfinite";
import { MultipleSelect } from "@/components/input/MultipleSelect";
import { useDebounce } from "@/hooks/useDebounce";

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

  const [tournamentSearch, setTournamentSearch] = useState("");
  const debouncedTournamentSearch = useDebounce(tournamentSearch, 300);

  const {
    tournaments,
    isLoading: isLoadingTournaments,
    isLoadingMore: isLoadingMoreTournaments,
    hasMore: hasMoreTournaments,
    loadMore: loadMoreTournaments,
  } = useTournamentsInfinite({
    search: debouncedTournamentSearch,
    limit: 20,
  });

  const roleOptions: { label: string; value: number }[] =
    rolesData?.data.items.map((role: Role) => ({
      label: role.name,
      value: role.id,
    })) ?? [];

  const tournamentOptions: { label: string; value: string }[] = tournaments.map((tournament) => ({
    label: tournament.name,
    value: tournament.id,
  }));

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
              onChange: (e) =>
                validator(e.value, ["required", "minLength"], { minLength: PASSWORD_LEN_MIN }),
            }}
            children={(field) => (
              <FormValidator
                validationKey={field.state.meta.errors.join(",") as FormRules}
                fieldAPI={field}
                options={{ minLength: PASSWORD_LEN_MIN }}
              >
                {(errorText) => (
                  <PasswordInput
                    name={field.name}
                    autoComplete="new-password"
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
            <MultipleSelect
              name="tournament_ids"
              value={field.state.value}
              options={tournamentOptions}
              onChange={(value) => field.handleChange(value)}
              label="Tournaments"
              placeholder="Select tournaments..."
              direction="row"
              isSearchable
              onSearch={setTournamentSearch}
              isLoading={isLoadingTournaments}
              onLoadMore={loadMoreTournaments}
              hasMore={hasMoreTournaments}
              isLoadingMore={isLoadingMoreTournaments}
            />
          )}
        </form.Field>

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
                {isUpdate ? "Update" : "Create"}
              </Button>
            )}
          />
        </div>
      </fieldset>
    </form>
  );
};
