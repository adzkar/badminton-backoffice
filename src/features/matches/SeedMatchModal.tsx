import { Dialog } from "@/components/dialog/Dialog";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/button/Button";
import { Select } from "@/components/input/Select";
import type { SelectOption } from "@/components/input/types";
import type { MatchListItem, SeedMatchRequest } from "@/types/matches";
import type { PlayerPair } from "@/types/player-pairs";

export interface SeedMatchModalProps {
  match: MatchListItem;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: SeedMatchRequest) => void;
  isLoading?: boolean;
  playerPairs: PlayerPair[];
}

export const SeedMatchModal = (props: SeedMatchModalProps) => {
  const { match, isOpen, onClose, onSubmit, isLoading = false, playerPairs } = props;

  const form = useForm({
    defaultValues: {
      pair_a_id: match.pair_a?.id || "",
      pair_b_id: match.pair_b?.id || "",
    },
    onSubmit: async ({ value }) => {
      onSubmit(value);
      onClose();
    },
  });

  const pairOptions: SelectOption<string>[] = playerPairs.map((pair) => ({
    label: `${pair.player1.name} / ${pair.player2.name} (${pair.player1.community.name})`,
    value: pair.id,
  }));

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Seed Match" className="min-w-96">
      <div className="mb-4">
        <div className="text-sm text-secondary mb-2">Select pairs for this match</div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        <form.Field
          name="pair_a_id"
          validators={{
            onChange: ({ value }) => (!value ? "Pair A is required" : undefined),
            onChangeAsync: async ({ value, fieldApi }) => {
              const pairBId = fieldApi.form.getFieldValue("pair_b_id");
              if (value && value === pairBId) {
                return "Pair A and Pair B must be different";
              }
              return undefined;
            },
          }}
        >
          {(field) => (
            <Select
              label="Pair A"
              name="pair_a"
              value={field.state.value}
              options={pairOptions}
              onChange={field.handleChange}
              error={field.state.meta.errors[0]}
              required
              isSearchable
            />
          )}
        </form.Field>

        <form.Field
          name="pair_b_id"
          validators={{
            onChange: ({ value }) => (!value ? "Pair B is required" : undefined),
            onChangeAsync: async ({ value, fieldApi }) => {
              const pairAId = fieldApi.form.getFieldValue("pair_a_id");
              if (value && value === pairAId) {
                return "Pair A and Pair B must be different";
              }
              return undefined;
            },
          }}
        >
          {(field) => (
            <Select
              label="Pair B"
              name="pair_b"
              value={field.state.value}
              options={pairOptions}
              onChange={field.handleChange}
              error={field.state.meta.errors[0]}
              required
              isSearchable
            />
          )}
        </form.Field>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outlined"
            color="other"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button type="submit" color="primary" isLoading={isLoading} className="flex-1">
            Seed Match
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
