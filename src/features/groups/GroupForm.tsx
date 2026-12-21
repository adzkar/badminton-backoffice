import { useState, useMemo } from "react";
import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { Input } from "@/components/input/Input";
import { MultipleSelect } from "@/components/input/MultipleSelect";
import type { SelectOption } from "@/components/input/types";
import type { FormRules } from "@/types/form";
import type { CreateGroupRequest } from "@/types/groups";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";
import { usePlayerPairsInfinite } from "@/services/player-pairs/usePlayerPairsInfinite";
import { useDebounce } from "@/hooks/useDebounce";

interface GroupFormProps {
  initialValues?: Partial<CreateGroupRequest>;
  onSubmit?: (data: CreateGroupRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  tournamentId: string;
}

export const GroupForm = (props: GroupFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false, tournamentId } = props;

  const [pairSearch, setPairSearch] = useState("");
  const debouncedPairSearch = useDebounce(pairSearch, 300);

  const {
    playerPairs,
    isLoading: isLoadingPairs,
    isLoadingMore: isLoadingMorePairs,
    hasMore: hasMorePairs,
    loadMore: loadMorePairs,
  } = usePlayerPairsInfinite({
    tournamentId,
    search: debouncedPairSearch,
    limit: 20,
  });

  const pairOptions: SelectOption<string>[] = useMemo(() => {
    return playerPairs.map((pair) => ({
      label: `${pair.player1.name} / ${pair.player2.name}`,
      value: pair.id,
    }));
  }, [playerPairs]);

  const form = useForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      pair_ids: initialValues?.pair_ids ?? [],
    } satisfies CreateGroupRequest,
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
                  placeholder="Group name (1–10 characters)"
                  direction="row"
                  error={errorText}
                />
              )}
            </FormValidator>
          )}
        />

        <form.Field
          name="pair_ids"
          validators={{
            onChange: (e) => (e.value.length === 0 ? "required" : undefined),
          }}
          children={(field) => (
            <FormValidator
              validationKey={field.state.meta.errors.join(",") as FormRules}
              fieldAPI={field}
            >
              {(errorText) => (
                <MultipleSelect<string>
                  name={field.name}
                  value={field.state.value}
                  options={pairOptions}
                  onChange={(values) => field.handleChange(values)}
                  label="Pairs"
                  placeholder="Select player pairs"
                  direction="row"
                  error={errorText}
                  isSearchable
                  onSearch={setPairSearch}
                  isLoading={isLoadingPairs}
                  onLoadMore={loadMorePairs}
                  hasMore={hasMorePairs}
                  isLoadingMore={isLoadingMorePairs}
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
