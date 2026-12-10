import { useState, useMemo } from "react";
import {
  useGetMatches,
  useStartMatch,
  useCompleteMatch,
  useWalkoverMatch,
  useCorrectScore,
  useSeedMatch,
} from "@/services/matches";
import { useGetPlayerPairs } from "@/services/player-pairs";
import { useQueryClient } from "@tanstack/react-query";
import { MatchesList } from "./MatchesList";
import { CompleteMatchModal } from "./CompleteMatchModal";
import { WalkoverModal } from "./WalkoverModal";
import { CorrectScoreModal } from "./CorrectScoreModal";
import { SeedMatchModal } from "./SeedMatchModal";
import type { PhaseViewProps } from "./type";
import type { PageSizeType } from "@/components/pagination/type";

type KnockoutListViewProps = Pick<
  PhaseViewProps,
  "phaseId" | "tournamentId" | "onMatchClick" | "onEditMatch"
>;

export const KnockoutListView = (props: KnockoutListViewProps) => {
  const { phaseId, tournamentId, onMatchClick, onEditMatch } = props;

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);

  // Modal states
  const [completeMatchId, setCompleteMatchId] = useState<string | null>(null);
  const [walkoverMatchId, setWalkoverMatchId] = useState<string | null>(null);
  const [correctScoreMatchId, setCorrectScoreMatchId] = useState<string | null>(null);
  const [seedMatchId, setSeedMatchId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data: matchesData, isLoading: matchesLoading } = useGetMatches(tournamentId, {
    phase_id: phaseId,
    page,
    page_size: pageSize,
  });

  const { data: playerPairsData } = useGetPlayerPairs(tournamentId, {
    page: 1,
    page_size: 100,
  });

  // Mutations
  const startMatchMutation = useStartMatch(tournamentId);
  const completeMatchMutation = useCompleteMatch(tournamentId);
  const walkoverMatchMutation = useWalkoverMatch(tournamentId);
  const correctScoreMutation = useCorrectScore(tournamentId);
  const seedMatchMutation = useSeedMatch(tournamentId);

  const matches = matchesData?.data.items ?? [];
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

  const invalidateMatches = () => {
    queryClient.invalidateQueries({
      queryKey: ["tournaments", tournamentId, "matches", "list"],
    });
  };

  // Action handlers
  const handleStartMatch = (matchId: string) => {
    startMatchMutation.mutate(matchId, { onSuccess: invalidateMatches });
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
      invalidateMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleWalkoverMatch = async (data: { winner_id: string; walkover_reason: string }) => {
    try {
      if (!walkoverMatchId) return;
      await walkoverMatchMutation.mutateAsync({ id: walkoverMatchId, data });
      setWalkoverMatchId(null);
      invalidateMatches();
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
      invalidateMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleSeedMatch = async (data: { pair_a_id?: string; pair_b_id?: string }) => {
    try {
      if (!seedMatchId) return;
      await seedMatchMutation.mutateAsync({ id: seedMatchId, data });
      setSeedMatchId(null);
      invalidateMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <>
      <MatchesList
        matches={matches}
        isLoading={matchesLoading}
        total={matchesData?.data.total ?? 0}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onViewDetail={(id) => onMatchClick?.(id)}
        onStartMatch={handleStartMatch}
        onCompleteMatch={(id) => setCompleteMatchId(id)}
        onWalkoverMatch={(id) => setWalkoverMatchId(id)}
        onCorrectScore={(id) => setCorrectScoreMatchId(id)}
        onSeedMatch={(id) => setSeedMatchId(id)}
        onEditMatch={(id) => onEditMatch?.(id)}
        emptyText="No matches found."
      />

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
    </>
  );
};
