import { LoadError } from "@/components/loadError/LoadError";
import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Icon } from "@iconify/react";
import { useGetPhases } from "@/services/phases";
import { queryKeys as courtQueryKeys } from "@/services/courts";
import { queryKeys as matchQueryKeys } from "@/services/matches";
import { LastUpdated } from "@/components/lastUpdated/LastUpdated";
import { Tabs } from "@/components/tabs/Tabs";
import { Chip } from "@/components/chip/Chip";
import type { TabItem } from "@/components/tabs/type";
import { Route } from "@/routes/_authenticated/schedule";
import { REST_MATCHES_QUERY } from "./matchRest";
import { SchedulePhaseView } from "./SchedulePhaseView";
import { useMessages } from "@/i18n/locale";
import { schedule } from "@/i18n/messages/schedule";
import { matchesPage } from "@/i18n/messages/matchesPage";
import { phases as phaseMessages } from "@/i18n/messages/phases";

/**
 * Match schedule by phase (phase tabs from the `?phase=` search param), rendered per court or per group by `SchedulePhaseView`.
 * Match lists poll in the background; court setup also polls while the court view is mounted.
 * The header's `LastUpdated` label tracks those query keys (the match key must match
 * `ScheduleCourtView`/`ScheduleGroupView`/`KnockoutBracketView`).
 * `SchedulePhaseView` also polls the tournament-wide list for short rest labels, tracked here too.
 * The phase, group and round lists are unpolled setup data and stay out of the label.
 *
 * Route: `/schedule` (see `docs/map/routes.md`).
 * Services: `matches`, `courts`, `communities`, `player-pairs`, `phases`, `rounds`, `groups`.
 */
export function SchedulePage() {
  const tournamentId = useActiveTournament();
  const navigate = useNavigate({ from: "/schedule" });
  const search = Route.useSearch();
  const t = useMessages(schedule);
  const noPhases = useMessages(matchesPage).noPhases;
  const phaseTypes = useMessages(phaseMessages).types;

  const [activePhaseId, setActivePhaseId] = useState<string | null>(search.phase ?? null);

  const phasesQuery = useGetPhases(tournamentId, {
    all: true,
  });

  const { data: phasesData, isLoading: phasesLoading } = phasesQuery;
  const phases = phasesData?.data.items ?? [];

  useEffect(() => {
    if (phases.length > 0 && !activePhaseId) {
      const firstPhaseId = phases[0].id;
      setActivePhaseId(firstPhaseId);
      navigate({
        search: (prev) => ({ ...prev, phase: firstPhaseId }),
        replace: true,
      });
    }
  }, [phases, activePhaseId, navigate]);

  const activePhase = phases.find((p) => p.id === activePhaseId);

  const phaseTabs: TabItem[] = phases.map((phase) => ({
    key: phase.id,
    label: (
      <div className="flex items-center gap-2">
        {phase.name}
        <Chip
          color={
            phase.phase_type === "group"
              ? "info"
              : phase.phase_type === "knockout"
                ? "accent"
                : "neutral"
          }
          size="sm"
        >
          {phaseTypes[phase.phase_type] ?? phase.phase_type}
        </Chip>
      </div>
    ),
  }));

  return (
    <>
      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">{t.title}</h1>
            <p className="text-secondary mt-2">{t.subtitle}</p>
          </div>
          {activePhaseId && (
            <LastUpdated
              className="ml-auto"
              queryKeys={[
                courtQueryKeys.getCourts(tournamentId, { all: true }),
                matchQueryKeys.getMatches(tournamentId, { phase_id: activePhaseId, all: true }),
                matchQueryKeys.getMatches(tournamentId, REST_MATCHES_QUERY),
              ]}
            />
          )}
        </div>
      </div>

      {/* Phase Tabs */}
      {phasesQuery.isLoadingError ? (
        <LoadError
          message={t.loadPhasesFailed}
          isRetrying={phasesQuery.isFetching}
          onRetry={() => void phasesQuery.refetch()}
        />
      ) : phasesLoading ? (
        <div className="h-12 bg-tertiary rounded animate-pulse mb-6" />
      ) : phases.length > 0 ? (
        <div className="mb-6">
          <Tabs
            tabs={phaseTabs}
            activeKey={activePhaseId ?? ""}
            onChange={(key) => {
              setActivePhaseId(key);
              navigate({
                search: (prev) => ({ ...prev, phase: key }),
              });
            }}
            variant="underline"
          />
        </div>
      ) : phasesData ? (
        <div className="bg-secondary rounded-lg border border-default p-6 text-center mb-6">
          <Icon icon="lucide:alert-circle" className="w-8 h-8 mx-auto text-warning mb-2" />
          <p className="text-secondary">{noPhases}</p>
        </div>
      ) : null}

      {/* Phase Content */}
      {activePhase ? (
        <SchedulePhaseView phase={activePhase} tournamentId={tournamentId} />
      ) : (
        !phasesLoading &&
        phases.length > 0 && (
          <div className="bg-secondary rounded-lg border border-default p-8 text-center">
            <Icon icon="lucide:inbox" className="w-12 h-12 mx-auto text-muted mb-4" />
            <p className="text-secondary">{t.selectPhase}</p>
          </div>
        )
      )}
    </>
  );
}
