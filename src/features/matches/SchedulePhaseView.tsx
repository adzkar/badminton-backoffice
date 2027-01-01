import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { LoadError } from "@/components/loadError/LoadError";
import { useGenerateBracket, useGetMatches } from "@/services/matches";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { Tabs } from "@/components/tabs/Tabs";
import type { TabItem } from "@/components/tabs/type";
import { DetailMatch } from "./DetailMatch";
import { UpdateMatch } from "./UpdateMatch";
import { GenerateBracketModal } from "./GenerateBracketModal";
import { KnockoutBracketView } from "./KnockoutBracketView";
import { ScheduleCourtView } from "./ScheduleCourtView";
import { ScheduleGroupView } from "./ScheduleGroupView";
import { getShortRestLabels, REST_MATCHES_QUERY } from "./matchRest";
import type { Phase } from "@/types/phases";
import type { GenerateBracketRound } from "@/types/matches";
import { useMessages } from "@/i18n/locale";
import { matchForms } from "@/i18n/messages/matchForms";
import { schedule } from "@/i18n/messages/schedule";
import { matchesPage } from "@/i18n/messages/matchesPage";

type GroupSubTab = "court" | "group";
type KnockoutSubTab = "court" | "bracket";

interface SchedulePhaseViewProps {
  phase: Phase;
  tournamentId: string;
}

/**
 * One phase on the Schedule: court and group views for group phases, court and bracket views
 * otherwise, plus the detail, update and generate-bracket dialogs.
 *
 * Also polls the whole tournament's matches (`REST_MATCHES_QUERY`) for the short rest labels,
 * because a player's adjacent match may be in another phase. `SchedulePage` tracks that key in
 * `LastUpdated`. If it cannot load, the schedule stays usable and says rest was not checked.
 */
export const SchedulePhaseView = (props: SchedulePhaseViewProps) => {
  const { phase, tournamentId } = props;

  const [detailMatchId, setDetailMatchId] = useState<string | null>(null);
  const [updateMatchId, setUpdateMatchId] = useState<string | null>(null);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);

  const [groupSubTab, setGroupSubTab] = useState<GroupSubTab>("court");
  const [knockoutSubTab, setKnockoutSubTab] = useState<KnockoutSubTab>("court");

  const queryClient = useQueryClient();
  const generateBracket = useGenerateBracket(tournamentId);
  const alert = useAlert();
  const t = useMessages(schedule);
  const bracketGenerated = useMessages(matchesPage).bracketGenerated;

  const restQuery = useGetMatches(tournamentId, REST_MATCHES_QUERY, { live: true });
  const restMatches = restQuery.data?.data.items;
  const restCheckedAt = restQuery.dataUpdatedAt;
  const restText = useMessages(matchForms).shortRest;
  const shortRestLabels = useMemo(
    () => (restMatches ? getShortRestLabels(restMatches, restCheckedAt, restText) : undefined),
    [restMatches, restCheckedAt, restText],
  );

  const handleGenerateBracket = async (
    rounds: GenerateBracketRound[],
    secondPlaceSlots: number,
    includeThirdPlaceMatch: boolean,
  ) => {
    try {
      await generateBracket.mutateAsync({
        phase_id: phase.id,
        rounds,
        second_place_slots: secondPlaceSlots,
        include_third_place_match: includeThirdPlaceMatch,
      });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "matches", "list"],
      });
      queryClient.invalidateQueries({ queryKey: ["phases", phase.id, "rounds", "list"] });
      setIsGenerateModalOpen(false);
      alert({ message: bracketGenerated, severity: "success" });
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const groupSubTabs: TabItem[] = [
    {
      key: "court",
      label: t.views.court,
      icon: <Icon icon="lucide:calendar" className="w-4 h-4" />,
    },
    {
      key: "group",
      label: t.views.group,
      icon: <Icon icon="lucide:layout-grid" className="w-4 h-4" />,
    },
  ];

  const knockoutSubTabs: TabItem[] = [
    {
      key: "court",
      label: t.views.court,
      icon: <Icon icon="lucide:calendar" className="w-4 h-4" />,
    },
    {
      key: "bracket",
      label: t.views.bracket,
      icon: <Icon icon="lucide:git-fork" className="w-4 h-4" />,
    },
  ];

  const renderContent = () => {
    if (phase.phase_type === "group") {
      return (
        <>
          <div className="mb-4">
            <Tabs
              tabs={groupSubTabs}
              activeKey={groupSubTab}
              onChange={(key) => setGroupSubTab(key as GroupSubTab)}
              variant="pill"
              size="sm"
            />
          </div>
          {groupSubTab === "court" && (
            <ScheduleCourtView
              phaseId={phase.id}
              tournamentId={tournamentId}
              onMatchClick={setDetailMatchId}
              onEditMatch={setUpdateMatchId}
              shortRestLabels={shortRestLabels}
            />
          )}
          {groupSubTab === "group" && (
            <ScheduleGroupView
              phaseId={phase.id}
              tournamentId={tournamentId}
              onMatchClick={setDetailMatchId}
              onEditMatch={setUpdateMatchId}
              shortRestLabels={shortRestLabels}
            />
          )}
        </>
      );
    }

    return (
      <>
        <div className="mb-4">
          <Tabs
            tabs={knockoutSubTabs}
            activeKey={knockoutSubTab}
            onChange={(key) => setKnockoutSubTab(key as KnockoutSubTab)}
            variant="pill"
            size="sm"
          />
        </div>

        {knockoutSubTab === "court" && (
          <ScheduleCourtView
            phaseId={phase.id}
            tournamentId={tournamentId}
            onMatchClick={setDetailMatchId}
            onEditMatch={setUpdateMatchId}
            shortRestLabels={shortRestLabels}
          />
        )}
        {knockoutSubTab === "bracket" && (
          <div className="bg-[var(--color-bg-secondary)] rounded-lg border border-[var(--color-border)] p-4">
            <KnockoutBracketView
              phaseId={phase.id}
              tournamentId={tournamentId}
              onMatchClick={setDetailMatchId}
              onEditMatch={setUpdateMatchId}
              shortRestLabels={shortRestLabels}
              onRequestGenerate={() => setIsGenerateModalOpen(true)}
              live
            />
          </div>
        )}
      </>
    );
  };

  return (
    <>
      <DetailMatch
        isOpen={!!detailMatchId}
        onClose={() => setDetailMatchId(null)}
        id={detailMatchId ?? ""}
        tournamentId={tournamentId}
      />
      <UpdateMatch
        isOpen={!!updateMatchId}
        onClose={() => setUpdateMatchId(null)}
        id={updateMatchId ?? ""}
        tournamentId={tournamentId}
      />
      {(phase.phase_type === "knockout" || phase.phase_type === "playoff") && (
        <GenerateBracketModal
          key={`${tournamentId}:${phase.id}`}
          isOpen={isGenerateModalOpen}
          onClose={() => setIsGenerateModalOpen(false)}
          tournamentId={tournamentId}
          onGenerate={handleGenerateBracket}
          isGenerating={generateBracket.isPending}
        />
      )}

      {restQuery.isLoadingError && (
        <div className="mb-4">
          <LoadError
            message={t.restFailed}
            isRetrying={restQuery.isFetching}
            onRetry={() => void restQuery.refetch()}
          />
        </div>
      )}

      {renderContent()}
    </>
  );
};
