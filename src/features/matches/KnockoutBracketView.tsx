import { LoadError } from "@/components/loadError/LoadError";
import { Icon } from "@iconify/react";
import { useGetMatches } from "@/services/matches";
import { useGetRounds } from "@/services/rounds";
import { Button } from "@/components/button/Button";
import { Skeleton } from "@/components/loadingAnimation/Skeleton";
import { EmptyData } from "@/components/emptyData/EmptyData";
import { BracketTree } from "./BracketTree";
import { orderBracketMatches } from "./orderBracketMatches";
import { useMatchActions } from "./useMatchActions";
import type { PhaseViewProps } from "./type";
import { useMessages } from "@/i18n/locale";
import { matchesPage } from "@/i18n/messages/matchesPage";
import { matches as matchMessages } from "@/i18n/messages/matches";

interface KnockoutBracketViewProps extends Pick<
  PhaseViewProps,
  "phaseId" | "tournamentId" | "onMatchClick" | "onEditMatch"
> {
  onRequestGenerate: () => void;
  live?: boolean;
  /** Short rest text by match id. Schedule only: Matches omits it and does no rest check. */
  shortRestLabels?: ReadonlyMap<string, string>;
}

export const KnockoutBracketView = (props: KnockoutBracketViewProps) => {
  const {
    phaseId,
    tournamentId,
    onMatchClick,
    onEditMatch,
    onRequestGenerate,
    live = false,
    shortRestLabels,
  } = props;

  const matchesQuery = useGetMatches(tournamentId, { phase_id: phaseId, all: true }, { live });

  const roundsQuery = useGetRounds(phaseId, { all: true });
  const t = useMessages(matchesPage).bracket;
  const generateLabel = useMessages(matchMessages).bracket.submit;
  const matches = matchesQuery.data?.data.items ?? [];
  const rounds = roundsQuery.data?.data.items ?? [];
  const { cardActions, modals } = useMatchActions({ tournamentId, matches });

  if (matchesQuery.isLoadingError || roundsQuery.isLoadingError) {
    return (
      <div className="space-y-3">
        {matchesQuery.isLoadingError && (
          <LoadError
            message={t.loadMatchesFailed}
            isRetrying={matchesQuery.isFetching}
            onRetry={() => void matchesQuery.refetch()}
          />
        )}
        {roundsQuery.isLoadingError && (
          <LoadError
            message={t.loadRoundsFailed}
            isRetrying={roundsQuery.isFetching}
            onRetry={() => void roundsQuery.refetch()}
          />
        )}
      </div>
    );
  }

  if (matchesQuery.isLoading || matchesQuery.isPlaceholderData || roundsQuery.isLoading) {
    return <Skeleton className="h-32 w-full" />;
  }

  const bracketRounds = orderBracketMatches(
    rounds.map((round) => ({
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
    })),
  );

  if (matches.length === 0) {
    return (
      <div className="py-12">
        <EmptyData text={t.notGenerated} />
        <div className="flex justify-center mt-4">
          <Button
            variant="filled"
            color="primary"
            onClick={onRequestGenerate}
            icon={<Icon icon="lucide:wand-2" className="w-4 h-4" />}
          >
            {generateLabel}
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
        shortRestLabels={shortRestLabels}
      />
    </>
  );
};
