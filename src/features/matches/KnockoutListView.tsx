import { useState } from "react";
import { useGetMatches } from "@/services/matches";
import { MatchesList } from "./MatchesList";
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

  const { data: matchesData, isLoading: matchesLoading } = useGetMatches(tournamentId, {
    phase_id: phaseId,
    page,
    page_size: pageSize,
  });

  const matches = matchesData?.data.items ?? [];

  return (
    <MatchesList
      matches={matches}
      isLoading={matchesLoading}
      total={matchesData?.data.total ?? 0}
      page={page}
      pageSize={pageSize}
      onPageChange={setPage}
      onPageSizeChange={setPageSize}
      onViewDetail={(id) => onMatchClick?.(id)}
      onEditMatch={(id) => onEditMatch?.(id)}
      emptyText="No matches found."
    />
  );
};
