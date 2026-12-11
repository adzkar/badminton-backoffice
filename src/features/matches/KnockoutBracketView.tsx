import { useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import {
  useGetMatches,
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
import { useGetRounds } from "@/services/rounds";
import { useGetPlayerPairs } from "@/services/player-pairs";
import { Button } from "@/components/button/Button";
import { EmptyData } from "@/components/emptyData/EmptyData";
import { BracketTree } from "./BracketTree";
import { CompleteMatchModal } from "./CompleteMatchModal";
import { WalkoverModal } from "./WalkoverModal";
import { CorrectScoreModal } from "./CorrectScoreModal";
import { SeedMatchModal } from "./SeedMatchModal";
import type { PhaseViewProps } from "./type";

interface KnockoutBracketViewProps extends Pick<
  PhaseViewProps,
  "phaseId" | "tournamentId" | "onMatchClick" | "onEditMatch"
> {
  onRequestGenerate: () => void;
}

export const KnockoutBracketView = (props: KnockoutBracketViewProps) => {
  const { phaseId, tournamentId, onMatchClick, onEditMatch, onRequestGenerate } = props;

  const [completeMatchId, setCompleteMatchId] = useState<string | null>(null);
  const [walkoverMatchId, setWalkoverMatchId] = useState<string | null>(null);
  const [correctScoreMatchId, setCorrectScoreMatchId] = useState<string | null>(null);
  const [seedMatchId, setSeedMatchId] = useState<string | null>(null);

  const { data: matchesData, refetch: refetchMatches } = useGetMatches(tournamentId, {
    phase_id: phaseId,
    page: 1,
    page_size: 100,
  });

  const { data: roundsData } = useGetRounds(phaseId);
  const { data: playerPairsData } = useGetPlayerPairs(tournamentId, {
    page: 1,
    page_size: 100,
  });

  const startMatchMutation = useStartMatch(tournamentId);
  const completeMatchMutation = useCompleteMatch(tournamentId);
  const walkoverMatchMutation = useWalkoverMatch(tournamentId);
  const correctScoreMutation = useCorrectScore(tournamentId);
  const seedMatchMutation = useSeedMatch(tournamentId);
  const unseedMatchAMutation = useUnseedMatchA(tournamentId);
  const unseedMatchBMutation = useUnseedMatchB(tournamentId);
  const resetMatchMutation = useResetMatch(tournamentId);
  const clearScheduleMutation = useClearScheduleMatch(tournamentId);

  const matches = matchesData?.data.items ?? [];
  const rounds = roundsData?.data.items ?? [];
  const playerPairs = playerPairsData?.data.items ?? [];

  const completeMatch = useMemo(
    () => matches.find((m) => m.id === completeMatchId),
    [matches, completeMatchId],
  );
  const walkoverMatch = useMemo(
    () => matches.find((m) => m.id === walkoverMatchId),
    [matches, walkoverMatchId],
  );
  const correctScoreMatch = useMemo(
    () => matches.find((m) => m.id === correctScoreMatchId),
    [matches, correctScoreMatchId],
  );
  const seedMatch = useMemo(
    () => matches.find((m) => m.id === seedMatchId),
    [matches, seedMatchId],
  );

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

  const handleStartMatch = async (matchId: string) => {
    try {
      await startMatchMutation.mutateAsync(matchId);
      await refetchMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleCompleteMatch = async (data: {
    winner_id: string;
    winner_score: number;
    loser_score: number;
    shuttles_used?: number;
  }) => {
    try {
      if (!completeMatchId) return;
      await completeMatchMutation.mutateAsync({ id: completeMatchId, data });
      setCompleteMatchId(null);
      await refetchMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleWalkoverMatch = async (data: { winner_id: string; walkover_reason: string }) => {
    try {
      if (!walkoverMatchId) return;
      await walkoverMatchMutation.mutateAsync({ id: walkoverMatchId, data });
      setWalkoverMatchId(null);
      await refetchMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleCorrectScore = async (data: {
    winner_id: string;
    winner_score: number;
    loser_score: number;
    shuttles_used?: number;
  }) => {
    try {
      if (!correctScoreMatchId) return;
      await correctScoreMutation.mutateAsync({ id: correctScoreMatchId, data });
      setCorrectScoreMatchId(null);
      await refetchMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleSeedMatch = async (data: { pair_a_id?: string; pair_b_id?: string }) => {
    try {
      if (!seedMatchId) return;
      await seedMatchMutation.mutateAsync({ id: seedMatchId, data });
      setSeedMatchId(null);
      await refetchMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleUnseedMatchA = async (matchId: string) => {
    try {
      await unseedMatchAMutation.mutateAsync(matchId);
      await refetchMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleUnseedMatchB = async (matchId: string) => {
    try {
      await unseedMatchBMutation.mutateAsync(matchId);
      await refetchMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleResetMatch = async (matchId: string) => {
    try {
      await resetMatchMutation.mutateAsync(matchId);
      await refetchMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleClearScheduleMatch = async (matchId: string) => {
    try {
      await clearScheduleMutation.mutateAsync(matchId);
      await refetchMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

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
      {completeMatch && (
        <CompleteMatchModal
          match={completeMatch}
          isOpen={!!completeMatchId}
          onClose={() => setCompleteMatchId(null)}
          onSubmit={handleCompleteMatch}
          isLoading={completeMatchMutation.isPending}
        />
      )}
      {walkoverMatch && (
        <WalkoverModal
          match={walkoverMatch}
          isOpen={!!walkoverMatchId}
          onClose={() => setWalkoverMatchId(null)}
          onSubmit={handleWalkoverMatch}
          isLoading={walkoverMatchMutation.isPending}
        />
      )}
      {correctScoreMatch && (
        <CorrectScoreModal
          match={correctScoreMatch}
          isOpen={!!correctScoreMatchId}
          onClose={() => setCorrectScoreMatchId(null)}
          onSubmit={handleCorrectScore}
          isLoading={correctScoreMutation.isPending}
        />
      )}
      {seedMatch && (
        <SeedMatchModal
          match={seedMatch}
          isOpen={!!seedMatchId}
          onClose={() => setSeedMatchId(null)}
          onSubmit={handleSeedMatch}
          isLoading={seedMatchMutation.isPending}
          playerPairs={playerPairs}
        />
      )}
      <BracketTree
        rounds={bracketRounds}
        onMatchClick={(id) => onMatchClick?.(id)}
        onStartMatch={handleStartMatch}
        onCompleteMatch={(id) => setCompleteMatchId(id)}
        onWalkoverMatch={(id) => setWalkoverMatchId(id)}
        onCorrectScore={(id) => setCorrectScoreMatchId(id)}
        onSeedMatch={(id) => setSeedMatchId(id)}
        onUnseedMatchA={handleUnseedMatchA}
        onUnseedMatchB={handleUnseedMatchB}
        onResetMatch={handleResetMatch}
        onClearScheduleMatch={handleClearScheduleMatch}
        onEditMatch={onEditMatch}
      />
    </>
  );
};
