import { LoadError } from "@/components/loadError/LoadError";
import { Fragment, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useGetMatches } from "@/services/matches";
import { useGetCourts } from "@/services/courts";
import { useIsSmallerThanDesktop } from "@/hooks/useScreenSize";
import { Button } from "@/components/button/Button";
import { Skeleton } from "@/components/loadingAnimation/Skeleton";
import { ScheduleMatchCard } from "./ScheduleMatchCard";
import { useMatchActions } from "./useMatchActions";
import type { MatchListItem } from "@/types/matches";
import { compareCourtName } from "@/utils/court";
import { intlFormatDate } from "@/utils/date";
import { INTL_LOCALE, useLocale, useMessages } from "@/i18n/locale";
import { schedule } from "@/i18n/messages/schedule";
import { matchesPage } from "@/i18n/messages/matchesPage";

interface ScheduleCourtViewProps {
  phaseId: string;
  tournamentId: string;
  onMatchClick?: (matchId: string) => void;
  onEditMatch?: (matchId: string) => void;
  /** Short rest text by match id, from `getShortRestLabels`. */
  shortRestLabels?: ReadonlyMap<string, string>;
}

const SLOT_HEIGHT_PX = 80;

function slotKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}-${date.getMinutes()}`;
}

function formatSlotLabel(date: Date, dateLocale: string): string {
  return date.toLocaleTimeString(dateLocale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * One phase's schedule by court. From `lg` up it is a time × court grid with local date
 * headings. Below `lg` it shows one court at a time with dates on the cards, so phones and
 * tablets never scroll sideways. Both list the courts that have scheduled matches.
 *
 * The picked court is kept by id, so a background refetch keeps it; if it leaves the data,
 * the first court is shown.
 *
 * Services: `matches` (polled), `courts`.
 */
export const ScheduleCourtView = (props: ScheduleCourtViewProps) => {
  const { phaseId, tournamentId, onMatchClick, onEditMatch, shortRestLabels } = props;

  const matchesQuery = useGetMatches(
    tournamentId,
    { phase_id: phaseId, all: true },
    { live: true },
  );
  const courtsQuery = useGetCourts(tournamentId, { all: true }, { live: true });

  const isCompactLayout = useIsSmallerThanDesktop();
  const { locale } = useLocale();
  const t = useMessages(schedule);
  const loadMatchesFailed = useMessages(matchesPage).bracket.loadMatchesFailed;
  const [pickedCourtId, setPickedCourtId] = useState<string | null>(null);

  const matches = matchesQuery.data?.data.items ?? [];
  const courts = courtsQuery.data?.data.items ?? [];
  const { cardActions, modals } = useMatchActions({ tournamentId, matches });

  const { scheduledMatches, unscheduledMatches } = useMemo(() => {
    const scheduled: MatchListItem[] = [];
    const unscheduled: MatchListItem[] = [];
    for (const m of matches) {
      if (m.scheduled_at && m.court) {
        scheduled.push(m);
      } else {
        unscheduled.push(m);
      }
    }
    return { scheduledMatches: scheduled, unscheduledMatches: unscheduled };
  }, [matches]);

  const { slots, courtIds, courtMap, slotMatchMap } = useMemo(() => {
    if (scheduledMatches.length === 0) {
      return { slots: [], courtIds: [], courtMap: {}, slotMatchMap: {} };
    }

    const uniqueTimes = Array.from(
      new Set(scheduledMatches.map((m) => new Date(m.scheduled_at!).getTime())),
    ).sort((a, b) => a - b);

    const allSlots: Date[] = uniqueTimes.map((t) => new Date(t));

    const usedCourtIds = Array.from(new Set(scheduledMatches.map((m) => m.court!.id)));
    const cMap: Record<string, string> = {};
    for (const c of courts) {
      cMap[c.id] = c.name;
    }
    for (const m of scheduledMatches) {
      if (m.court && !cMap[m.court.id]) {
        cMap[m.court.id] = m.court.name;
      }
    }
    const sortedCourtIds = usedCourtIds.sort((a, b) =>
      compareCourtName({ name: cMap[a] }, { name: cMap[b] }),
    );

    const smMap: Record<string, Record<string, MatchListItem[]>> = {};
    for (const m of scheduledMatches) {
      const sk = slotKey(new Date(m.scheduled_at!));
      const courtId = m.court!.id;
      if (!smMap[sk]) smMap[sk] = {};
      if (!smMap[sk][courtId]) smMap[sk][courtId] = [];
      smMap[sk][courtId].push(m);
    }

    return {
      slots: allSlots,
      courtIds: sortedCourtIds,
      courtMap: cMap,
      slotMatchMap: smMap,
    };
  }, [scheduledMatches, courts]);

  if (matchesQuery.isLoadingError || courtsQuery.isLoadingError) {
    return (
      <div className="space-y-3">
        {matchesQuery.isLoadingError && (
          <LoadError
            message={loadMatchesFailed}
            isRetrying={matchesQuery.isFetching}
            onRetry={() => void matchesQuery.refetch()}
          />
        )}
        {courtsQuery.isLoadingError && (
          <LoadError
            message={t.loadCourtsFailed}
            isRetrying={courtsQuery.isFetching}
            onRetry={() => void courtsQuery.refetch()}
          />
        )}
      </div>
    );
  }

  if (matchesQuery.isLoading || matchesQuery.isPlaceholderData || courtsQuery.isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  const sharedCardProps = {
    onViewDetail: onMatchClick,
    ...cardActions,
    onEditMatch,
  };

  const activeCourtId = courtIds.find((id) => id === pickedCourtId) ?? courtIds[0];
  const activeCourtMatches = slots.flatMap(
    (slot) => slotMatchMap[slotKey(slot)]?.[activeCourtId] ?? [],
  );

  return (
    <>
      {modals}

      {/* Calendar Grid */}
      {slots.length > 0 && courtIds.length > 0 ? (
        isCompactLayout ? (
          <>
            <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label={t.court}>
              {courtIds.map((courtId) => (
                <Button
                  key={courtId}
                  variant={courtId === activeCourtId ? "filled" : "outlined"}
                  aria-pressed={courtId === activeCourtId}
                  onClick={() => setPickedCourtId(courtId)}
                >
                  {courtMap[courtId] ?? courtId}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeCourtMatches.map((m) => (
                <ScheduleMatchCard
                  key={m.id}
                  match={m}
                  shortRest={shortRestLabels?.get(m.id)}
                  {...sharedCardProps}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="overflow-x-auto">
            <div
              className="grid"
              style={{
                gridTemplateColumns: `5rem repeat(${courtIds.length}, minmax(180px, 1fr))`,
                minWidth: `${5 + courtIds.length * 180}px`,
              }}
            >
              {/* Header row */}
              <div className="sticky top-0 z-10 bg-[var(--color-bg-primary)] border-b border-r border-[var(--color-border)] px-2 py-2 text-xs font-medium text-[var(--color-text-tertiary)] uppercase tracking-wide">
                {t.time}
              </div>
              {courtIds.map((courtId) => (
                <div
                  key={courtId}
                  className="sticky top-0 z-10 bg-[var(--color-bg-primary)] border-b border-r border-[var(--color-border)] px-3 py-2 text-sm font-semibold text-center"
                >
                  {courtMap[courtId] ?? courtId}
                </div>
              ))}

              {slots.map((slot, index) => {
                const sk = slotKey(slot);
                const slotMatches = slotMatchMap[sk] ?? {};
                const startsDay = slot.toDateString() !== slots[index - 1]?.toDateString();

                return (
                  <Fragment key={`time-${sk}`}>
                    {startsDay && (
                      <h2 className="col-span-full border-b border-default bg-tertiary px-3 py-2 text-sm font-semibold">
                        {intlFormatDate(slot, INTL_LOCALE[locale])}
                      </h2>
                    )}
                    <div
                      className="border-b border-r border-[var(--color-border)] px-2 py-2 text-xs text-[var(--color-text-tertiary)] flex items-start"
                      style={{ minHeight: `${SLOT_HEIGHT_PX}px` }}
                    >
                      {formatSlotLabel(slot, INTL_LOCALE[locale])}
                    </div>
                    {courtIds.map((courtId) => {
                      const cellMatches = slotMatches[courtId] ?? [];
                      return (
                        <div
                          key={`cell-${sk}-${courtId}`}
                          className="border-b border-r border-[var(--color-border)] p-1.5 flex flex-col gap-1"
                          style={{ minHeight: `${SLOT_HEIGHT_PX}px` }}
                        >
                          {cellMatches.map((m) => (
                            <ScheduleMatchCard
                              key={m.id}
                              match={m}
                              compact
                              shortRest={shortRestLabels?.get(m.id)}
                              {...sharedCardProps}
                            />
                          ))}
                        </div>
                      );
                    })}
                  </Fragment>
                );
              })}
            </div>
          </div>
        )
      ) : (
        scheduledMatches.length === 0 && (
          <div className="bg-[var(--color-bg-secondary)] rounded-lg border border-[var(--color-border)] p-10 text-center">
            <Icon
              icon="lucide:calendar-x"
              className="w-10 h-10 mx-auto text-[var(--color-text-muted)] mb-3"
            />
            <p className="text-[var(--color-text-secondary)] text-sm">{t.noScheduled}</p>
          </div>
        )
      )}

      {/* Unscheduled section */}
      {unscheduledMatches.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-3 flex items-center gap-2">
            <Icon icon="lucide:clock" className="w-4 h-4" />
            {t.unscheduled(unscheduledMatches.length)}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {unscheduledMatches.map((m) => (
              <ScheduleMatchCard
                key={m.id}
                match={m}
                shortRest={shortRestLabels?.get(m.id)}
                {...sharedCardProps}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
};
