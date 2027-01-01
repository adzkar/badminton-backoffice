import { useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import { useGetMatches } from "@/services/matches";
import { useGetCourts } from "@/services/courts";
import { useGetCommunities } from "@/services/communities";
import { MatchesList } from "./MatchesList";
import { MatchFilters } from "./MatchFilters";
import { useMatchActions } from "./useMatchActions";
import type { PhaseViewProps } from "./type";
import type { PageSizeType } from "@/components/pagination/type";
import type { SelectOption } from "@/components/input/types";
import { compareCourtName } from "@/utils/court";
import { useMessages } from "@/i18n/locale";
import { matchesPage } from "@/i18n/messages/matchesPage";

export const GroupPhaseView = (props: PhaseViewProps) => {
  const { phaseId, tournamentId, onMatchClick, onEditMatch } = props;

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedCourt, setSelectedCourt] = useState("");
  const [selectedCommunity, setSelectedCommunity] = useState("");

  const t = useMessages(matchesPage);

  const { data: courtsData } = useGetCourts(tournamentId, { all: true });
  const { data: communitiesData } = useGetCommunities(tournamentId, { all: true });

  const courtOptions: SelectOption<string>[] = useMemo(() => {
    if (!courtsData?.data?.items) return [{ label: t.filters.allCourts, value: "" }];
    return [
      { label: t.filters.allCourts, value: "" },
      ...[...courtsData.data.items].sort(compareCourtName).map((court: any) => ({
        label: court.name,
        value: court.id,
      })),
    ];
  }, [courtsData, t]);

  const communityOptions: SelectOption<string>[] = useMemo(() => {
    if (!communitiesData?.data?.items) return [{ label: t.filters.allCommunities, value: "" }];
    return [
      { label: t.filters.allCommunities, value: "" },
      ...communitiesData.data.items.map((community: any) => ({
        label: community.name,
        value: community.id,
      })),
    ];
  }, [communitiesData, t]);

  const { data: matchesData, isLoading: matchesLoading } = useGetMatches(tournamentId, {
    phase_id: phaseId,
    page,
    page_size: pageSize,
    ...(selectedStatus && { status: selectedStatus }),
    ...(selectedCourt && { court_id: selectedCourt }),
    ...(selectedCommunity && { community_id: selectedCommunity }),
  });

  const { cardActions, modals } = useMatchActions({
    tournamentId,
    matches: matchesData?.data.items ?? [],
  });

  return (
    <div className="space-y-6">
      {/* Matches Section */}
      <div className="bg-secondary rounded-lg border border-default p-4">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Icon icon="lucide:swords" className="w-5 h-5" />
          {t.title}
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
          {...cardActions}
          onEditMatch={onEditMatch}
        />
      </div>

      {modals}
    </div>
  );
};
