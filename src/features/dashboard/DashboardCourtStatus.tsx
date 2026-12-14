import { LoadError } from "@/components/loadError/LoadError";
import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo } from "react";
import { Chip } from "@/components/chip/Chip";
import { useGetCourts } from "@/services/courts";
import { useGetMatches } from "@/services/matches";
import { compareCourtName } from "@/utils/court";
import { formatPairLabel } from "@/utils/pair";

/** Shared with `DashboardPage` so its "Last updated" label reads the same cache entries. */
export const COURTS_QUERY = { all: true } as const;
export const ONGOING_MATCHES_QUERY = { all: true, status: "ongoing" } as const;

type CourtStatusType = "available" | "live" | "maintenance" | "unknown";

interface CourtStatusItem {
  id: string;
  name: string;
  status: CourtStatusType;
  matchLabel?: string;
}

const STATUS_CONFIG = {
  available: {
    label: "Available",
    color: "success" as const,
    dot: "bg-[var(--color-success)]",
  },
  live: {
    label: "Live Match",
    color: "accent" as const,
    dot: "bg-[var(--color-accent)] animate-live",
  },
  unknown: {
    label: "Unknown",
    color: "neutral" as const,
    dot: "bg-[var(--color-text-muted)]",
  },
  maintenance: {
    label: "Maintenance",
    color: "warning" as const,
    dot: "bg-[var(--color-warning)]",
  },
} as const;

function CourtStatusRow({ court }: { court: CourtStatusItem }) {
  const config = STATUS_CONFIG[court.status];

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="font-medium break-words">{court.name}</p>
        {court.matchLabel && (
          <p className="text-xs text-tertiary truncate max-w-[180px]">{court.matchLabel}</p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${config.dot}`} />
        <Chip color={config.color}>{config.label}</Chip>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="card space-y-3 p-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i}>
          {i > 0 && <div className="divider mb-3" />}
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              <div className="h-4 w-20 rounded bg-[var(--color-bg-tertiary)] animate-pulse" />
              <div className="h-3 w-32 rounded bg-[var(--color-bg-tertiary)] animate-pulse" />
            </div>
            <div className="h-6 w-20 rounded bg-[var(--color-bg-tertiary)] animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardCourtStatus() {
  const tournamentId = useActiveTournament();

  const courtsQuery = useGetCourts(tournamentId, COURTS_QUERY, {
    live: true,
  });

  const ongoingQuery = useGetMatches(tournamentId, ONGOING_MATCHES_QUERY, { live: true });

  const { data: courtsData } = courtsQuery;
  const { data: ongoingData } = ongoingQuery;
  const isLoading = courtsQuery.isLoading || ongoingQuery.isLoading;

  const courts: CourtStatusItem[] = useMemo(() => {
    const courtItems = courtsData?.data.items ?? [];
    const ongoingMatches = ongoingData?.data.items ?? [];

    const courtMatchMap = new Map<string, string>();
    for (const match of ongoingMatches) {
      if (match.court) {
        const pairALabel = formatPairLabel(match.pair_a);
        const pairBLabel = formatPairLabel(match.pair_b);
        courtMatchMap.set(match.court.id, `${pairALabel} vs ${pairBLabel}`);
      }
    }

    return [...courtItems].sort(compareCourtName).map((court) => {
      if (court.deleted_at) {
        return { id: court.id, name: court.name, status: "maintenance" as const };
      }
      const matchLabel = courtMatchMap.get(court.id);
      if (matchLabel) {
        return { id: court.id, name: court.name, status: "live" as const, matchLabel };
      }
      return { id: court.id, name: court.name, status: ongoingData ? "available" : "unknown" };
    });
  }, [courtsData, ongoingData]);

  return (
    <>
      <h2 className="text-xl font-semibold pt-4">Court Status</h2>
      {courtsQuery.isLoadingError && (
        <LoadError
          message="Could not load courts."
          isRetrying={courtsQuery.isFetching}
          onRetry={() => void courtsQuery.refetch()}
        />
      )}
      {ongoingQuery.isLoadingError && (
        <LoadError
          message="Could not load ongoing matches. Court occupancy is unknown."
          isRetrying={ongoingQuery.isFetching}
          onRetry={() => void ongoingQuery.refetch()}
        />
      )}
      {isLoading ? (
        <LoadingSkeleton />
      ) : courts.length === 0 ? (
        courtsData && (
          <div className="card px-6 py-8 text-center text-secondary">No courts configured</div>
        )
      ) : (
        <div className="card space-y-3 p-6">
          {courts.map((court, index) => (
            <div key={court.id}>
              {index > 0 && <div className="divider" />}
              <CourtStatusRow court={court} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
