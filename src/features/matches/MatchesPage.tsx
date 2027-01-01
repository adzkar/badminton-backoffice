import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Route } from "@/routes/_authenticated/matches";
import { Icon } from "@iconify/react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetPhases } from "@/services/phases";
import { useGenerateBracket } from "@/services/matches";
import { useAlert } from "@/hooks/useAlert";
import { useGetProfile } from "@/services/auth";
import { ROLES } from "@/constants/auth";
import { Button } from "@/components/button/Button";
import { Tabs } from "@/components/tabs/Tabs";
import type { TabItem } from "@/components/tabs/type";
import { Chip } from "@/components/chip/Chip";
import { GroupPhaseView } from "./GroupPhaseView";
import { KnockoutPhaseView } from "./KnockoutPhaseView";
import { PlayoffPhaseView } from "./PlayoffPhaseView";
import { KnockoutListView } from "./KnockoutListView";
import { CreateMatch } from "./CreateMatch";
import { UpdateMatch } from "./UpdateMatch";
import { DetailMatch } from "./DetailMatch";
import { useMessages } from "@/i18n/locale";
import { matchesPage } from "@/i18n/messages/matchesPage";
import { phases as phaseMessages } from "@/i18n/messages/phases";

/**
 * Matches by phase (phase tabs from `?phase=`): picks a group, knockout, playoff or list view by phase type; bracket generation and create/update/detail dialogs.
 * The dashboard shortcut uses `?createMatch=true` to open the create form once a phase is available.
 *
 * Route: `/matches` (see `docs/map/routes.md`).
 * Services: `auth`, `matches`, `courts`, `communities`, `player-pairs`, `phases`, `rounds`, `groups`.
 */
export function MatchesPage() {
  const tournamentId = useActiveTournament();
  const navigate = useNavigate({ from: "/matches" });
  const search = Route.useSearch();
  const queryClient = useQueryClient();
  const { data: profile } = useGetProfile();

  const [activePhaseId, setActivePhaseId] = useState<string | null>(search.phase ?? null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateMatchId, setUpdateMatchId] = useState<string | null>(null);
  const [detailMatchId, setDetailMatchId] = useState<string | null>(null);

  const { data: phasesData, isLoading: phasesLoading } = useGetPhases(tournamentId, {
    all: true,
  });

  const generateBracket = useGenerateBracket(tournamentId);
  const alert = useAlert();
  const t = useMessages(matchesPage);
  const phaseTypes = useMessages(phaseMessages).types;

  const phases = phasesData?.data.items ?? [];

  // Set first phase as active if none selected (URL or state)
  useEffect(() => {
    if (phases.length > 0 && !activePhaseId) {
      const firstPhaseId = phases[0].id;
      setActivePhaseId(firstPhaseId);
      // Update URL to reflect the default selection
      navigate({
        search: (prev) => ({ ...prev, phase: firstPhaseId }),
        replace: true,
      });
    }
  }, [phases, activePhaseId, navigate]);

  const activePhase = phases.find((p) => p.id === activePhaseId);
  const roles = profile?.data.roles ?? [];
  const canCreateMatch =
    !!tournamentId &&
    !!activePhase &&
    (roles.includes(ROLES.SUPERADMIN) || roles.includes(ROLES.ADMIN));

  const closeCreateMatch = () => {
    setIsCreateOpen(false);
    if (search.createMatch) {
      void navigate({
        search: (prev) => ({ ...prev, createMatch: undefined }),
        replace: true,
      });
    }
  };

  const tabs: TabItem[] = phases.map((phase) => ({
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

  const handleGenerateBracket = async (
    rounds: {
      name: string;
      sequence: number;
      match_count: number;
      points_to_win: number;
    }[],
    secondPlaceSlots: number,
    includeThirdPlaceMatch: boolean,
  ): Promise<boolean> => {
    try {
      if (!activePhaseId) return false;

      await generateBracket.mutateAsync({
        phase_id: activePhaseId,
        rounds,
        second_place_slots: secondPlaceSlots,
        include_third_place_match: includeThirdPlaceMatch,
      });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "matches", "list"],
      });
      queryClient.invalidateQueries({ queryKey: ["phases", activePhaseId, "rounds", "list"] });
      alert({ message: t.bracketGenerated, severity: "success" });
      return true;
    } catch {
      // Shown by the global MutationCache handler.
      return false;
    }
  };

  const renderPhaseContent = () => {
    if (!activePhase) {
      return (
        <div className="bg-secondary rounded-lg border border-default p-8 text-center">
          <Icon icon="lucide:inbox" className="w-12 h-12 mx-auto text-muted mb-4" />
          <p className="text-secondary">{t.selectPhase}</p>
        </div>
      );
    }

    switch (activePhase.phase_type) {
      case "group":
        return (
          <GroupPhaseView
            phaseId={activePhase.id}
            tournamentId={tournamentId}
            onMatchClick={(id) => setDetailMatchId(id)}
            onEditMatch={(id) => setUpdateMatchId(id)}
          />
        );
      case "knockout":
        return (
          <KnockoutPhaseView
            phaseId={activePhase.id}
            tournamentId={tournamentId}
            onMatchClick={(id) => setDetailMatchId(id)}
            onEditMatch={(id) => setUpdateMatchId(id)}
            onGenerateBracket={handleGenerateBracket}
            isGenerating={generateBracket.isPending}
          />
        );
      case "playoff":
        return (
          <PlayoffPhaseView
            phaseId={activePhase.id}
            tournamentId={tournamentId}
            onMatchClick={(id) => setDetailMatchId(id)}
            onEditMatch={(id) => setUpdateMatchId(id)}
            onGenerateBracket={handleGenerateBracket}
            isGenerating={generateBracket.isPending}
          />
        );
      default:
        return (
          <div className="bg-secondary rounded-lg border border-default p-4">
            <KnockoutListView
              phaseId={activePhase.id}
              tournamentId={tournamentId}
              onMatchClick={(id) => setDetailMatchId(id)}
              onEditMatch={(id) => setUpdateMatchId(id)}
            />
          </div>
        );
    }
  };

  return (
    <>
      <CreateMatch
        isOpen={canCreateMatch && (isCreateOpen || search.createMatch === true)}
        onClose={closeCreateMatch}
        tournamentId={tournamentId}
        phaseId={activePhaseId || undefined}
      />
      <UpdateMatch
        isOpen={!!updateMatchId}
        onClose={() => setUpdateMatchId(null)}
        id={updateMatchId ?? ""}
        tournamentId={tournamentId}
      />
      <DetailMatch
        isOpen={!!detailMatchId}
        onClose={() => setDetailMatchId(null)}
        id={detailMatchId ?? ""}
        tournamentId={tournamentId}
      />

      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">{t.title}</h1>
            <p className="text-secondary mt-2">{t.subtitle}</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
            disabled={!canCreateMatch}
          >
            {t.newMatch}
          </Button>
        </div>
      </div>

      {/* Phase Tabs */}
      {phasesLoading ? (
        <div className="h-12 bg-tertiary rounded animate-pulse mb-6" />
      ) : phases.length > 0 ? (
        <div className="mb-6">
          <Tabs
            tabs={tabs}
            activeKey={activePhaseId ?? ""}
            onChange={(key) => {
              setActivePhaseId(key);
              navigate({
                search: (prev) => ({ ...prev, phase: key }),
              });
            }}
            variant="underline"
            fullWidth={false}
          />
        </div>
      ) : (
        <div className="bg-secondary rounded-lg border border-default p-6 text-center mb-6">
          <Icon icon="lucide:alert-circle" className="w-8 h-8 mx-auto text-warning mb-2" />
          <p className="text-secondary">{t.noPhases}</p>
        </div>
      )}

      {/* Phase Content */}
      {renderPhaseContent()}
    </>
  );
}
