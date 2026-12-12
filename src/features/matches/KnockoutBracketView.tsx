import { Icon } from "@iconify/react";
import { useGetMatches } from "@/services/matches";
import { useGetRounds } from "@/services/rounds";
import { Button } from "@/components/button/Button";
import { EmptyData } from "@/components/emptyData/EmptyData";
import { BracketTree } from "./BracketTree";
import { useMatchActions } from "./useMatchActions";
import type { PhaseViewProps } from "./type";

interface KnockoutBracketViewProps extends Pick<
  PhaseViewProps,
  "phaseId" | "tournamentId" | "onMatchClick" | "onEditMatch"
> {
  onRequestGenerate: () => void;
  live?: boolean;
}

export const KnockoutBracketView = (props: KnockoutBracketViewProps) => {
  const {
    phaseId,
    tournamentId,
    onMatchClick,
    onEditMatch,
    onRequestGenerate,
    live = false,
  } = props;

  const { data: matchesData } = useGetMatches(
    tournamentId,
    { phase_id: phaseId, all: true },
    { live },
  );

  const { data: roundsData } = useGetRounds(phaseId, { all: true });
  const matches = matchesData?.data.items ?? [];
  const rounds = roundsData?.data.items ?? [];
  const { cardActions, modals } = useMatchActions({ tournamentId, matches });

  const bracketRounds = rounds.map((round) => ({
    id: round.id,
    name: round.name,
    sequence: round.sequence,
    matches: matches
      .filter((m) => m.round_id?.id === round.id)
      .map((m) => ({
        id: m.id,
        next_match_id: m.next_match_id,
        next_match_slot: m.next_match_slot,
        status: m.status,
        scheduled_at: m.scheduled_at,
        court: m.court,
        pair_a: m.pair_a,
        pair_b: m.pair_b,
        winner_id: m.winner_id,
        winner_score: m.winner_score,
        loser_score: m.loser_score,
      })),
  }));

  if (matches.length === 0) {
    return (
      <div className="py-12">
        <EmptyData text="No bracket generated yet. Click the button above to generate a bracket." />
        <div className="flex justify-center mt-4">
          <Button
            variant="filled"
            color="primary"
            onClick={onRequestGenerate}
            icon={<Icon icon="lucide:wand-2" className="w-4 h-4" />}
          >
            Generate Bracket
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      {modals}
      <BracketTree
        rounds={bracketRounds}
        onMatchClick={(id) => onMatchClick?.(id)}
        {...cardActions}
        onEditMatch={onEditMatch}
      />
    </>
  );
};
