import { useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import { useGetMatches } from "@/services/matches";
import { useGetCourts } from "@/services/courts";
import { useGetCommunities } from "@/services/communities";
import { useGetPlayerPairs } from "@/services/player-pairs";
import { useStartMatch } from "@/services/matches/useStartMatch";
import { useCompleteMatch } from "@/services/matches/useCompleteMatch";
import { useWalkoverMatch } from "@/services/matches/useWalkoverMatch";
import { useCorrectScore } from "@/services/matches/useCorrectScore";
import { useSeedMatch } from "@/services/matches/useSeedMatch";
import { useQueryClient } from "@tanstack/react-query";
import { MatchesList } from "./MatchesList";
import { MatchFilters } from "./MatchFilters";
import { CompleteMatchModal } from "./CompleteMatchModal";
import { WalkoverModal } from "./WalkoverModal";
import { CorrectScoreModal } from "./CorrectScoreModal";
import { SeedMatchModal } from "./SeedMatchModal";
import type { PhaseViewProps } from "./type";
import type { PageSizeType } from "@/components/pagination/type";
import type { SelectOption } from "@/components/input/types";

export const GroupPhaseView = (props: PhaseViewProps) => {
  const { phaseId, tournamentId, onMatchClick, onEditMatch } = props;

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedCourt, setSelectedCourt] = useState("");
  const [selectedCommunity, setSelectedCommunity] = useState("");

  // Modal states
  const [completeMatchModal, setCompleteMatchModal] = useState<{
    isOpen: boolean;
    matchId: string;
  }>({
    isOpen: false,
    matchId: "",
  });
  const [walkoverModal, setWalkoverModal] = useState<{
    isOpen: boolean;
    matchId: string;
  }>({
    isOpen: false,
    matchId: "",
  });
  const [correctScoreModal, setCorrectScoreModal] = useState<{
    isOpen: boolean;
    matchId: string;
  }>({
    isOpen: false,
    matchId: "",
  });
  const [seedMatchModal, setSeedMatchModal] = useState<{
    isOpen: boolean;
    matchId: string;
  }>({
    isOpen: false,
    matchId: "",
  });

  const queryClient = useQueryClient();

  const { data: courtsData } = useGetCourts(tournamentId, { all: true });
  const { data: communitiesData } = useGetCommunities(tournamentId, { all: true });
  const { data: playerPairsData } = useGetPlayerPairs(tournamentId, { all: true });

  // Mutations
  const startMatchMutation = useStartMatch(tournamentId);
  const completeMatchMutation = useCompleteMatch(tournamentId);
  const walkoverMatchMutation = useWalkoverMatch(tournamentId);
  const correctScoreMutation = useCorrectScore(tournamentId);
  const seedMatchMutation = useSeedMatch(tournamentId);

  const courtOptions: SelectOption<string>[] = useMemo(() => {
    if (!courtsData?.data?.items) return [{ label: "All Courts", value: "" }];
    return [
      { label: "All Courts", value: "" },
      ...courtsData.data.items.map((court: any) => ({
        label: court.name,
        value: court.id,
      })),
    ];
  }, [courtsData]);

  const communityOptions: SelectOption<string>[] = useMemo(() => {
    if (!communitiesData?.data?.items) return [{ label: "All Communities", value: "" }];
    return [
      { label: "All Communities", value: "" },
      ...communitiesData.data.items.map((community: any) => ({
        label: community.name,
        value: community.id,
      })),
    ];
  }, [communitiesData]);

  const { data: matchesData, isLoading: matchesLoading } = useGetMatches(tournamentId, {
    phase_id: phaseId,
    page,
    page_size: pageSize,
    ...(selectedStatus && { status: selectedStatus }),
    ...(selectedCourt && { court_id: selectedCourt }),
    ...(selectedCommunity && { community_id: selectedCommunity }),
  });

  // Action handlers
  const handleStartMatch = (matchId: string) => {
    startMatchMutation.mutate(matchId, {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["tournaments", tournamentId, "matches", "list"],
        });
      },
    });
  };

  const handleCompleteMatch = (matchId: string) => {
    setCompleteMatchModal({ isOpen: true, matchId });
  };

  const handleWalkoverMatch = (matchId: string) => {
    setWalkoverModal({ isOpen: true, matchId });
  };

  const handleCorrectScore = (matchId: string) => {
    setCorrectScoreModal({ isOpen: true, matchId });
  };

  const handleSeedMatch = (matchId: string) => {
    setSeedMatchModal({ isOpen: true, matchId });
  };

  const getMatchById = (matchId: string) => {
    return matchesData?.data.items.find((match) => match.id === matchId);
  };

  return (
    <div className="space-y-6">
      {/* Matches Section */}
      <div className="bg-secondary rounded-lg border border-default p-4">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Icon icon="lucide:swords" className="w-5 h-5" />
          Matches
        </h3>

        <MatchFilters
          selectedStatus={selectedStatus}
          selectedCourt={selectedCourt}
          selectedCommunity={selectedCommunity}
          onStatusChange={setSelectedStatus}
          onCourtChange={setSelectedCourt}
          onCommunityChange={setSelectedCommunity}
          courtOptions={courtOptions}
          communityOptions={communityOptions}
        />

        <MatchesList
          matches={matchesData?.data.items ?? []}
          isLoading={matchesLoading}
          total={matchesData?.data.total ?? 0}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          onViewDetail={(id) => onMatchClick?.(id)}
          onStartMatch={handleStartMatch}
          onCompleteMatch={handleCompleteMatch}
          onWalkoverMatch={handleWalkoverMatch}
          onCorrectScore={handleCorrectScore}
          onSeedMatch={handleSeedMatch}
          onEditMatch={onEditMatch}
        />
      </div>

      {/* Modals */}
      {completeMatchModal.isOpen && getMatchById(completeMatchModal.matchId) && (
        <CompleteMatchModal
          match={getMatchById(completeMatchModal.matchId)!}
          isOpen={completeMatchModal.isOpen}
          onClose={() => setCompleteMatchModal({ isOpen: false, matchId: "" })}
          onSubmit={(data) => {
            completeMatchMutation.mutate(
              { id: completeMatchModal.matchId, data },
              {
                onSuccess: () => {
                  setCompleteMatchModal({ isOpen: false, matchId: "" });
                  queryClient.invalidateQueries({
                    queryKey: ["tournaments", tournamentId, "matches", "list"],
                  });
                },
              },
            );
          }}
          isLoading={completeMatchMutation.isPending}
        />
      )}

      {walkoverModal.isOpen && getMatchById(walkoverModal.matchId) && (
        <WalkoverModal
          match={getMatchById(walkoverModal.matchId)!}
          isOpen={walkoverModal.isOpen}
          onClose={() => setWalkoverModal({ isOpen: false, matchId: "" })}
          onSubmit={(data) => {
            walkoverMatchMutation.mutate(
              { id: walkoverModal.matchId, data },
              {
                onSuccess: () => {
                  setWalkoverModal({ isOpen: false, matchId: "" });
                  queryClient.invalidateQueries({
                    queryKey: ["tournaments", tournamentId, "matches", "list"],
                  });
                },
              },
            );
          }}
          isLoading={walkoverMatchMutation.isPending}
        />
      )}

      {correctScoreModal.isOpen && getMatchById(correctScoreModal.matchId) && (
        <CorrectScoreModal
          match={getMatchById(correctScoreModal.matchId)!}
          isOpen={correctScoreModal.isOpen}
          onClose={() => setCorrectScoreModal({ isOpen: false, matchId: "" })}
          onSubmit={(data) => {
            correctScoreMutation.mutate(
              { id: correctScoreModal.matchId, data },
              {
                onSuccess: () => {
                  setCorrectScoreModal({ isOpen: false, matchId: "" });
                  queryClient.invalidateQueries({
                    queryKey: ["tournaments", tournamentId, "matches", "list"],
                  });
                },
              },
            );
          }}
          isLoading={correctScoreMutation.isPending}
        />
      )}

      {seedMatchModal.isOpen &&
        getMatchById(seedMatchModal.matchId) &&
        playerPairsData?.data?.items && (
          <SeedMatchModal
            match={getMatchById(seedMatchModal.matchId)!}
            isOpen={seedMatchModal.isOpen}
            onClose={() => setSeedMatchModal({ isOpen: false, matchId: "" })}
            onSubmit={(data) => {
              seedMatchMutation.mutate(
                { id: seedMatchModal.matchId, data },
                {
                  onSuccess: () => {
                    setSeedMatchModal({ isOpen: false, matchId: "" });
                    queryClient.invalidateQueries({
                      queryKey: ["tournaments", tournamentId, "matches", "list"],
                    });
                  },
                },
              );
            }}
            isLoading={seedMatchMutation.isPending}
            playerPairs={playerPairsData.data.items}
          />
        )}
    </div>
  );
};
