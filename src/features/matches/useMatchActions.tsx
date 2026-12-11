import { useState, type ReactNode } from "react";
import { useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import {
  useStartMatch,
  useCompleteMatch,
  useWalkoverMatch,
  useCorrectScore,
  useSeedMatch,
  useUnseedMatchA,
  useUnseedMatchB,
  useResetMatch,
  useClearScheduleMatch,
} from "@/services/matches";
import { useGetPlayerPairs } from "@/services/player-pairs";
import { CompleteMatchModal } from "./CompleteMatchModal";
import { WalkoverModal } from "./WalkoverModal";
import { CorrectScoreModal } from "./CorrectScoreModal";
import { SeedMatchModal } from "./SeedMatchModal";
import type {
  CompleteMatchRequest,
  CorrectedMatch,
  CorrectScoreRequest,
  MatchListItem,
  SeedMatchRequest,
  WalkoverMatchRequest,
} from "@/types/matches";

type ModalKind = "complete" | "walkover" | "correctScore" | "seed";

/** Handlers in the shape `MatchesList`, `BracketTree` and `ScheduleMatchCard` accept. */
export interface MatchCardActions {
  onStartMatch: (matchId: string) => void;
  onCompleteMatch: (matchId: string) => void;
  onWalkoverMatch: (matchId: string) => void;
  onCorrectScore: (matchId: string) => void;
  onSeedMatch: (matchId: string) => void;
  onUnseedMatchA: (matchId: string) => void;
  onUnseedMatchB: (matchId: string) => void;
  onResetMatch: (matchId: string) => void;
  onClearScheduleMatch: (matchId: string) => void;
}

export interface UseMatchActionsOptions {
  tournamentId: string;
  /** Matches the view currently shows; modal targets are looked up here. */
  matches: MatchListItem[];
  /** Called with the correct-score response (carries `manual_prize_review_required`). */
  onCorrectScoreSuccess?: (response: CorrectedMatch) => void;
}

const isFinished = (match: MatchListItem) =>
  match.status === "completed" || match.status === "walkover";

/**
 * Shared match lifecycle actions for the match and schedule views: start, complete,
 * walkover, correct score, seed, unseed A/B, reset and clear schedule.
 *
 * Owns the mutations, which action modal is open, and match query invalidation
 * (`["tournaments", tournamentId, "matches"]`, on success and on error). Errors are
 * alerted by the global `MutationCache` handler; there is no success alert.
 *
 * Pitfalls:
 * - Modals close only when the request succeeds, so a `400`/`409` keeps the input.
 * - Complete/walkover can return `409` after the result was committed (deferred
 *   bracket-topology error). The refetch then shows the match as finished, and the
 *   Complete/Walkover modal is not rendered for a finished match, so it closes
 *   instead of inviting a retry that would fail.
 * - A row action is ignored while the same mutation is still pending.
 *
 * @returns `cardActions` to spread into the list/bracket/card component and
 * `modals` to render once in the view.
 */
export const useMatchActions = ({
  tournamentId,
  matches,
  onCorrectScoreSuccess,
}: UseMatchActionsOptions): { cardActions: MatchCardActions; modals: ReactNode } => {
  const [active, setActive] = useState<{ kind: ModalKind; matchId: string } | null>(null);
  const queryClient = useQueryClient();

  const { data: playerPairsData } = useGetPlayerPairs(tournamentId, { all: true });

  const startMutation = useStartMatch(tournamentId);
  const completeMutation = useCompleteMatch(tournamentId);
  const walkoverMutation = useWalkoverMatch(tournamentId);
  const correctScoreMutation = useCorrectScore(tournamentId);
  const seedMutation = useSeedMatch(tournamentId);
  const unseedAMutation = useUnseedMatchA(tournamentId);
  const unseedBMutation = useUnseedMatchB(tournamentId);
  const resetMutation = useResetMatch(tournamentId);
  const clearScheduleMutation = useClearScheduleMatch(tournamentId);

  const refreshMatches = () =>
    queryClient.invalidateQueries({ queryKey: ["tournaments", tournamentId, "matches"] });

  const runRowAction =
    (mutation: UseMutationResult<unknown, Error, string>) => (matchId: string) => {
      if (mutation.isPending) return;
      mutation.mutate(matchId, { onSettled: refreshMatches });
    };

  /** Runs a modal submit; closes the modal only on success. */
  const submitModal = async <T,>(request: (matchId: string) => Promise<T>) => {
    if (!active) return undefined;
    try {
      const result = await request(active.matchId);
      setActive(null);
      return result;
    } catch {
      // Shown by the global MutationCache handler; the modal keeps its input.
      return undefined;
    } finally {
      void refreshMatches();
    }
  };

  const open = (kind: ModalKind) => (matchId: string) => setActive({ kind, matchId });

  const target = active ? matches.find((m) => m.id === active.matchId) : undefined;
  const modalMatch = (kind: ModalKind) => (active?.kind === kind ? target : undefined);
  const completeMatch = modalMatch("complete");
  const walkoverMatch = modalMatch("walkover");
  const correctScoreMatch = modalMatch("correctScore");
  const seedMatch = modalMatch("seed");
  const close = () => setActive(null);

  const modals = (
    <>
      {completeMatch && !isFinished(completeMatch) && (
        <CompleteMatchModal
          match={completeMatch}
          isOpen
          onClose={close}
          onSubmit={(data: CompleteMatchRequest) =>
            submitModal((id) => completeMutation.mutateAsync({ id, data }))
          }
          isLoading={completeMutation.isPending}
        />
      )}
      {walkoverMatch && !isFinished(walkoverMatch) && (
        <WalkoverModal
          match={walkoverMatch}
          isOpen
          onClose={close}
          onSubmit={(data: WalkoverMatchRequest) =>
            submitModal((id) => walkoverMutation.mutateAsync({ id, data }))
          }
          isLoading={walkoverMutation.isPending}
        />
      )}
      {correctScoreMatch && (
        <CorrectScoreModal
          match={correctScoreMatch}
          isOpen
          onClose={close}
          onSubmit={async (data: CorrectScoreRequest) => {
            const response = await submitModal((id) =>
              correctScoreMutation.mutateAsync({ id, data }),
            );
            if (response) onCorrectScoreSuccess?.(response.data);
          }}
          isLoading={correctScoreMutation.isPending}
        />
      )}
      {seedMatch && (
        <SeedMatchModal
          match={seedMatch}
          isOpen
          onClose={close}
          onSubmit={(data: SeedMatchRequest) =>
            submitModal((id) => seedMutation.mutateAsync({ id, data }))
          }
          isLoading={seedMutation.isPending}
          playerPairs={playerPairsData?.data.items ?? []}
        />
      )}
    </>
  );

  return {
    cardActions: {
      onStartMatch: runRowAction(startMutation),
      onCompleteMatch: open("complete"),
      onWalkoverMatch: open("walkover"),
      onCorrectScore: open("correctScore"),
      onSeedMatch: open("seed"),
      onUnseedMatchA: runRowAction(unseedAMutation),
      onUnseedMatchB: runRowAction(unseedBMutation),
      onResetMatch: runRowAction(resetMutation),
      onClearScheduleMatch: runRowAction(clearScheduleMutation),
    },
    modals,
  };
};
