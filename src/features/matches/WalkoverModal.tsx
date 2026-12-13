import { Dialog } from "@/components/dialog/Dialog";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/button/Button";
import { Select } from "@/components/input/Select";
import { TextAreaInput } from "@/components/input/TextAreaInput";
import { Input } from "@/components/input/Input";
import type { SelectOption } from "@/components/input/types";
import type { MatchListItem, WalkoverMatchRequest } from "@/types/matches";
import { formatPairLabel } from "@/utils/pair";

export interface WalkoverModalProps {
  match: MatchListItem;
  isOpen: boolean;
  onClose: () => void;
  /** Resolves when the request settles; the caller closes the modal on success. */
  onSubmit: (data: WalkoverMatchRequest) => Promise<unknown> | void;
  isLoading?: boolean;
}

export const WalkoverModal = (props: WalkoverModalProps) => {
  const { match, isOpen, onClose, onSubmit, isLoading = false } = props;

  const form = useForm({
    defaultValues: {
      winner_id: "",
      walkover_reason: "",
      shuttles_used: match.shuttles_used || 0,
    },
    onSubmit: async ({ value }) => {
      await onSubmit(value);
    },
  });

  const winnerOptions: SelectOption<string>[] = [match.pair_a, match.pair_b].flatMap((pair) =>
    pair ? [{ label: formatPairLabel(pair), value: pair.id }] : [],
  );

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Walkover Match">
      <div className="mb-4">
        <div className="text-sm text-secondary mb-2">
          {formatPairLabel(match.pair_a)} vs {formatPairLabel(match.pair_b)}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        <form.Field
          name="winner_id"
          validators={{
            onChange: ({ value }) => (!value ? "Winner is required" : undefined),
          }}
        >
          {(field) => (
            <Select
              label="Winner"
              name="winner"
              value={field.state.value}
              options={winnerOptions}
              onChange={field.handleChange}
              error={field.state.meta.errors[0]}
              required
            />
          )}
        </form.Field>

        <form.Field
          name="walkover_reason"
          validators={{
            onChange: ({ value }) => (!value.trim() ? "Reason is required" : undefined),
          }}
        >
          {(field) => (
            <TextAreaInput
              label="Walkover Reason"
              name="walkover_reason"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              error={field.state.meta.errors[0]}
              placeholder="Enter the reason for walkover..."
              rows={3}
              required
            />
          )}
        </form.Field>

        <form.Field name="shuttles_used">
          {(field) => (
            <Input
              label="Shuttles Used"
              name="shuttles_used"
              type="number"
              inputMode="numeric"
              className="text-xl tabular-nums"
              value={field.state.value.toString()}
              onChange={(e) => field.handleChange(Number(e.target.value))}
              error={field.state.meta.errors[0]}
            />
          )}
        </form.Field>

        <div className="flex gap-3 pt-4 max-md:flex-wrap max-md:sticky max-md:bottom-0 max-md:bg-secondary max-md:pb-1">
          <Button
            type="button"
            variant="outlined"
            color="other"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 max-md:flex-auto"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            color="danger"
            isLoading={isLoading}
            className="flex-1 max-md:flex-auto"
          >
            Confirm Walkover
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
