import { useState } from "react";
import { Button } from "@/components/button/Button";
import { InputNumber } from "@/components/input/InputNumber";
import { Select } from "@/components/input/Select";
import type { UpdateMatchRequest } from "@/types/matches";
import { useForm } from "@tanstack/react-form";
import { useMessages } from "@/i18n/locale";
import { matches } from "@/i18n/messages/matches";
import type { SelectOption } from "@/components/input/types";
import { DateTimePicker } from "@/components/input/DateTimePicker";
import { useDebounce } from "@/hooks/useDebounce";
import { useCourtsInfinite } from "@/services/courts";
import type { RestMatch } from "./matchRest";
import { ShortRestWarning } from "./ShortRestWarning";
import { matchForms } from "@/i18n/messages/matchForms";

interface UpdateMatchFormProps {
  initialValues?: Partial<UpdateMatchRequest>;
  onSubmit?: (data: UpdateMatchRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  tournamentId: string;
  /** The saved match, so its players can be checked for short rest at the proposed time. */
  match: RestMatch;
}

export const UpdateMatchForm = (props: UpdateMatchFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false, tournamentId, match } = props;

  const [courtSearch, setCourtSearch] = useState("");
  const debouncedCourtSearch = useDebounce(courtSearch, 300);

  const {
    courts,
    isLoading: isCourtsLoading,
    isLoadingMore: isCourtsLoadingMore,
    hasMore: hasMoreCourts,
    loadMore: loadMoreCourts,
  } = useCourtsInfinite({ tournamentId, search: debouncedCourtSearch });

  const t = useMessages(matches);
  const copy = useMessages(matchForms);

  const form = useForm({
    defaultValues: {
      court_id: initialValues?.court_id ?? "",
      points_to_win: initialValues?.points_to_win ?? 30,
      scheduled_at:
        initialValues?.scheduled_at ??
        (() => {
          const d = new Date();
          d.setHours(22, 0, 0, 0);
          return d.toISOString();
        })(),
      shuttles_used: initialValues?.shuttles_used ?? 0,
    } satisfies UpdateMatchRequest,
    onSubmit: async ({ value }) => {
      onSubmit?.(value);
    },
  });

  const courtOptions: SelectOption<string>[] = courts.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="flex flex-col gap-4"
    >
      <form.Field
        name="court_id"
        children={(field) => (
          <Select<string>
            name={field.name}
            value={field.state.value}
            onChange={(value) => field.handleChange(value)}
            options={courtOptions}
            label={copy.court}
            placeholder={copy.courtPlaceholder}
            direction="row"
            isSearchable
            onSearch={setCourtSearch}
            isLoading={isCourtsLoading}
            onLoadMore={loadMoreCourts}
            hasMore={hasMoreCourts}
            isLoadingMore={isCourtsLoadingMore}
          />
        )}
      />

      <form.Field
        name="points_to_win"
        children={(field) => (
          <InputNumber
            name={field.name}
            value={field.state.value}
            onChange={(value) => field.handleChange(value ?? 21)}
            label={t.targetScore}
            placeholder={t.targetScore}
            direction="row"
            message={t.targetScoreHelp}
            inputAttributes={{ "aria-describedby": `${field.name}-message` }}
          />
        )}
      />

      <form.Field
        name="scheduled_at"
        children={(field) => (
          <DateTimePicker
            name={field.name}
            value={field.state.value ? new Date(field.state.value) : null}
            onChange={(value) => field.handleChange(value ? value.toISOString() : "")}
            label={copy.scheduledAt}
            placeholder={copy.datePlaceholder}
            direction="row"
          />
        )}
      />

      <form.Subscribe
        selector={(state) => state.values.scheduled_at}
        children={(scheduledAt) => (
          <ShortRestWarning
            tournamentId={tournamentId}
            match={{ ...match, scheduled_at: scheduledAt || null }}
          />
        )}
      />

      <form.Field
        name="shuttles_used"
        children={(field) => (
          <InputNumber
            name={field.name}
            value={field.state.value}
            onChange={(value) => field.handleChange(value ?? 0)}
            label={copy.shuttlesUsed}
            placeholder={copy.shuttlesPlaceholder}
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
              {copy.save}
            </Button>
          )}
        />
      </div>
    </form>
  );
};
