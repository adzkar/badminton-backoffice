import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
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
import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { formatPairLabel } from "@/utils/pair";
import { CompleteMatchModal } from "./CompleteMatchModal";
import { WalkoverModal } from "./WalkoverModal";
import { CorrectScoreModal } from "./CorrectScoreModal";
import { SeedMatchModal } from "./SeedMatchModal";
import { useMessages } from "@/i18n/locale";
import { matches as matchMessages } from "@/i18n/messages/matches";
import type {
  CompleteMatchRequest,
  CorrectedMatch,
  CorrectScoreRequest,
  MatchListItem,
  SeedMatchRequest,
  WalkoverMatchRequest,
} from "@/types/matches";

type ModalKind = "complete" | "walkover" | "correctScore" | "seed";

interface ActiveModal {
  kind: ModalKind;
  matchId: string;
  /** The match as it was when the modal opened; the form is filled from it. */
  match: MatchListItem | undefined;
  /** Set once this admin submitted, so a refetch showing the match finished closes it. */
  submitted: boolean;
}
type ConfirmKind = "reset" | "clearSchedule" | "unseedA" | "unseedB";

interface ConfirmCopy {
  title: string;
  body: ReactNode;
  confirmLabel: string;
  successMessage: string;
}

/**
 * Confirmation text per action (D-04, D-08 Option A). An unknown match gets the
 * completed/walkover reset copy, the one that warns about downstream state.
 */
const confirmCopy = (
  kind: ConfirmKind,
  match: MatchListItem | undefined,
  assignPairs: typeof matchMessages.en.assignPairs,
): ConfirmCopy => {
  switch (kind) {
    case "reset":
      if (match?.status === "ongoing") {
        return {
          title: "Undo start",
          body: "The match goes back to pending, as if it had not been started. Start it again when the pairs are ready.",
          confirmLabel: "Undo start",
          successMessage: "Match start undone",
        };
      }
      return {
        title: "Reset match",
        body: (
          <>
            <p>This clears the result and puts the match back to pending.</p>
            <p className="mt-2 font-medium text-danger">
              It does NOT reverse what already followed from the result: winner advancement into
              later matches, standings, rankings and prize effects stay as they are and must be
              fixed by hand.
            </p>
            {match?.status === "completed" && (
              <p className="mt-2">To fix a wrong score, use Correct score instead.</p>
            )}
          </>
        ),
        confirmLabel: "Reset match",
        successMessage: "Match reset",
      };
    case "clearSchedule":
      return {
        title: "Clear schedule",
        body: "This removes the court and time from the match. It stays in the draw and can be scheduled again.",
        confirmLabel: "Clear schedule",
        successMessage: "Schedule cleared",
      };
    case "unseedA":
    case "unseedB": {
      const slot = kind === "unseedA" ? "A" : "B";
      const pair = kind === "unseedA" ? match?.pair_a : match?.pair_b;
      const pairLabel = pair ? formatPairLabel(pair) : assignPairs.pairFallback;
      return {
        title: assignPairs.remove(slot),
        body: assignPairs.removeBody(slot, pairLabel),
        confirmLabel: assignPairs.remove(slot),
        successMessage: assignPairs.removeSuccess(slot),
      };
    }
  }
};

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
 * alerted by the global `MutationCache` handler; every action shows a success alert.
 *
 * Reset, clear schedule and unseed A/B open a confirmation first (D-04); Cancel sends
 * no request. Reset on an `ongoing` match is worded "Undo start"; on a completed or
 * walkover match the copy says downstream advancement, standings, rankings and prize
 * effects are not reversed (D-08 Option A). Start has no confirmation.
 *
 * When a score correction returns `manual_prize_review_required`, it raises a persistent
 * alert that links to Prize ranks, so every view that can correct a score gets it.
 *
 * Pitfalls:
 * - Modals close only when the request succeeds, so a `400`/`409` keeps the input.
 * - Complete/walkover can return `409` after the result was committed (deferred
 *   bracket-topology error). Once this admin has submitted, a refetch showing the
 *   match finished closes the Complete/Walkover modal instead of inviting a retry
 *   that would fail.
 * - A row action or confirmation is ignored while the same mutation is still pending.
 * - Confirmations, like modals, close only when the request succeeds.
 * - Safe under background refetch (`EVENT_DAY_REFETCH_MS` on the Schedule): `cardActions`
 *   keeps the same function identities across renders (memoized cards stay memoized),
 *   modals render the match as it was when opened, so a refetch never resets their input,
 *   and a match another admin finished meanwhile keeps its modal open for the API `409`
 *   to explain on submit. Confirmations read the live match, so their copy can only
 *   escalate (Undo start becomes the reset warning). There are no optimistic updates and
 *   the post-mutation invalidation cancels any in-flight poll, so a card never reverts.
 *
 * @returns `cardActions` to spread into the list/bracket/card component and
 * `modals` to render once in the view.
 */
export const useMatchActions = ({
  tournamentId,
  matches,
  onCorrectScoreSuccess,
}: UseMatchActionsOptions): { cardActions: MatchCardActions; modals: ReactNode } => {
  const [active, setActive] = useState<ActiveModal | null>(null);
  const [confirm, setConfirm] = useState<{ kind: ConfirmKind; matchId: string } | null>(null);
  const queryClient = useQueryClient();
  const alert = useAlert();
  const navigate = useNavigate();
  const t = useMessages(matchMessages);

  const { data: playerPairsData } = useGetPlayerPairs(tournamentId, { all: true });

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

  // Refetching in the hook's `onSettled` keeps Start pending until the card has changed.
  const startMutation = useStartMatch(tournamentId, { onSettled: refreshMatches });

  const succeed = (message: string) => alert({ message, severity: "success" });

  /** Stays until dismissed: payouts are not adjusted by a correction and need a manual check. */
  const askForPrizeReview = (match: MatchListItem) =>
    alert({
      severity: "warning",
      duration: null,
      message: `Check prize payouts: the corrected score for ${formatPairLabel(match.pair_a)} vs ${formatPairLabel(match.pair_b)} needs a manual prize review.`,
      action: { label: "Open Prize ranks", onClick: () => navigate({ to: "/prize-ranks" }) },
    });

  const confirmMutations: Record<ConfirmKind, UseMutationResult<unknown, Error, string>> = {
    reset: resetMutation,
    clearSchedule: clearScheduleMutation,
    unseedA: unseedAMutation,
    unseedB: unseedBMutation,
  };

  const startMatch = (matchId: string) => {
    if (startMutation.isPending) return;
    startMutation.mutate(matchId, {
      onSuccess: () => succeed("Match started"),
    });
  };

  const ask = (kind: ConfirmKind) => (matchId: string) => setConfirm({ kind, matchId });

  const confirmMatch = confirm ? matches.find((m) => m.id === confirm.matchId) : undefined;
  const copy = confirm ? confirmCopy(confirm.kind, confirmMatch, t.assignPairs) : undefined;
  const confirmMutation = confirm ? confirmMutations[confirm.kind] : undefined;

  /** Sends the confirmed request; closes the confirmation only on success. */
  const runConfirmed = async () => {
    if (!confirm || !copy || !confirmMutation || confirmMutation.isPending) return;
    try {
      await confirmMutation.mutateAsync(confirm.matchId);
      setConfirm(null);
      succeed(copy.successMessage);
    } catch {
      // Shown by the global MutationCache handler; the confirmation stays open.
    } finally {
      void refreshMatches();
    }
  };

  /** Runs a modal submit; closes the modal only on success. */
  const submitModal = async <T,>(
    request: (matchId: string) => Promise<T>,
    successMessage: string,
  ) => {
    if (!active) return undefined;
    setActive((current) => current && { ...current, submitted: true });
    try {
      const result = await request(active.matchId);
      setActive(null);
      succeed(successMessage);
      return result;
    } catch {
      // Shown by the global MutationCache handler; the modal keeps its input.
      return undefined;
    } finally {
      void refreshMatches();
    }
  };

  const open = (kind: ModalKind) => (matchId: string) =>
    setActive({
      kind,
      matchId,
      match: matches.find((m) => m.id === matchId),
      submitted: false,
    });

  const liveTarget = active ? matches.find((m) => m.id === active.matchId) : undefined;
  const target = active?.match ?? liveTarget;
  /** Complete/walkover close once this admin's submit left the match finished (late `409`). */
  const finishedAfterSubmit = !!active?.submitted && !!liveTarget && isFinished(liveTarget);
  const modalMatch = (kind: ModalKind) => (active?.kind === kind ? target : undefined);
  const completeMatch = modalMatch("complete");
  const walkoverMatch = modalMatch("walkover");
  const correctScoreMatch = modalMatch("correctScore");
  const seedMatch = modalMatch("seed");
  const close = () => setActive(null);

  const modals = (
    <>
      {completeMatch && !finishedAfterSubmit && (
        <CompleteMatchModal
          match={completeMatch}
          isOpen
          onClose={close}
          onSubmit={(data: CompleteMatchRequest) =>
            submitModal((id) => completeMutation.mutateAsync({ id, data }), "Match completed")
          }
          isLoading={completeMutation.isPending}
        />
      )}
      {walkoverMatch && !finishedAfterSubmit && (
        <WalkoverModal
          match={walkoverMatch}
          isOpen
          onClose={close}
          onSubmit={(data: WalkoverMatchRequest) =>
            submitModal((id) => walkoverMutation.mutateAsync({ id, data }), "Walkover recorded")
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
            const response = await submitModal(
              (id) => correctScoreMutation.mutateAsync({ id, data }),
              "Score corrected",
            );
            if (!response) return;
            if (response.data.manual_prize_review_required) askForPrizeReview(correctScoreMatch);
            onCorrectScoreSuccess?.(response.data);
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
            submitModal((id) => seedMutation.mutateAsync({ id, data }), t.assignPairs.success)
          }
          isLoading={seedMutation.isPending}
          playerPairs={playerPairsData?.data.items ?? []}
        />
      )}
      {confirm && copy && (
        <Dialog isOpen onClose={() => setConfirm(null)} title={copy.title}>
          <div className="max-w-md">{copy.body}</div>
          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outlined"
              onClick={() => setConfirm(null)}
              disabled={confirmMutation?.isPending}
            >
              Cancel
            </Button>
            <Button color="danger" onClick={runConfirmed} isLoading={confirmMutation?.isPending}>
              {copy.confirmLabel}
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );

  const handlers: MatchCardActions = {
    onStartMatch: startMatch,
    onCompleteMatch: open("complete"),
    onWalkoverMatch: open("walkover"),
    onCorrectScore: open("correctScore"),
    onSeedMatch: open("seed"),
    onUnseedMatchA: ask("unseedA"),
    onUnseedMatchB: ask("unseedB"),
    onResetMatch: ask("reset"),
    onClearScheduleMatch: ask("clearSchedule"),
  };
  const handlersRef = useRef(handlers);
  useLayoutEffect(() => {
    handlersRef.current = handlers;
  });

  /** Stable identities that call the latest handlers, so memoized cards skip re-renders. */
  const cardActions = useMemo<MatchCardActions>(
    () => ({
      onStartMatch: (id) => handlersRef.current.onStartMatch(id),
      onCompleteMatch: (id) => handlersRef.current.onCompleteMatch(id),
      onWalkoverMatch: (id) => handlersRef.current.onWalkoverMatch(id),
      onCorrectScore: (id) => handlersRef.current.onCorrectScore(id),
      onSeedMatch: (id) => handlersRef.current.onSeedMatch(id),
      onUnseedMatchA: (id) => handlersRef.current.onUnseedMatchA(id),
      onUnseedMatchB: (id) => handlersRef.current.onUnseedMatchB(id),
      onResetMatch: (id) => handlersRef.current.onResetMatch(id),
      onClearScheduleMatch: (id) => handlersRef.current.onClearScheduleMatch(id),
    }),
    [],
  );

  return {
    cardActions,
    modals,
  };
};
