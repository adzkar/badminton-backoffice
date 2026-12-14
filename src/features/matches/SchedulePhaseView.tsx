import { useState } from "react";
import { Icon } from "@iconify/react";
import { useGetMatches, useGenerateBracket } from "@/services/matches";
import { useQueryClient } from "@tanstack/react-query";
import { Tabs } from "@/components/tabs/Tabs";
import { Button } from "@/components/button/Button";
import type { TabItem } from "@/components/tabs/type";
import { DetailMatch } from "./DetailMatch";
import { UpdateMatch } from "./UpdateMatch";
import { GenerateBracketModal } from "./GenerateBracketModal";
import { KnockoutBracketView } from "./KnockoutBracketView";
import { ScheduleCourtView } from "./ScheduleCourtView";
import { ScheduleGroupView } from "./ScheduleGroupView";
import type { Phase } from "@/types/phases";
import type { GenerateBracketRound } from "@/types/matches";

type GroupSubTab = "court" | "group";
type KnockoutSubTab = "court" | "bracket";

interface SchedulePhaseViewProps {
  phase: Phase;
  tournamentId: string;
}

export const SchedulePhaseView = (props: SchedulePhaseViewProps) => {
  const { phase, tournamentId } = props;

  const [detailMatchId, setDetailMatchId] = useState<string | null>(null);
  const [updateMatchId, setUpdateMatchId] = useState<string | null>(null);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);

  const [groupSubTab, setGroupSubTab] = useState<GroupSubTab>("court");
  const [knockoutSubTab, setKnockoutSubTab] = useState<KnockoutSubTab>("court");

  const queryClient = useQueryClient();
  const generateBracket = useGenerateBracket(tournamentId);

  const { data: matchesData } = useGetMatches(tournamentId, {
    phase_id: phase.id,
    page: 1,
    page_size: 1,
  });
  const hasMatches = (matchesData?.data.total ?? 0) > 0;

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
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const groupSubTabs: TabItem[] = [
    {
      key: "court",
      label: "Court View",
      icon: <Icon icon="lucide:calendar" className="w-4 h-4" />,
    },
    {
      key: "group",
      label: "Group View",
      icon: <Icon icon="lucide:layout-grid" className="w-4 h-4" />,
    },
  ];

  const knockoutSubTabs: TabItem[] = [
    {
      key: "court",
      label: "Court View",
      icon: <Icon icon="lucide:calendar" className="w-4 h-4" />,
    },
    {
      key: "bracket",
      label: "Bracket View",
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
            />
          )}
          {groupSubTab === "group" && (
            <ScheduleGroupView
              phaseId={phase.id}
              tournamentId={tournamentId}
              onMatchClick={setDetailMatchId}
              onEditMatch={setUpdateMatchId}
            />
          )}
        </>
      );
    }

    return (
      <>
        <div className="flex items-center justify-between mb-4">
          <Tabs
            tabs={knockoutSubTabs}
            activeKey={knockoutSubTab}
            onChange={(key) => setKnockoutSubTab(key as KnockoutSubTab)}
            variant="pill"
            size="sm"
          />
          {knockoutSubTab === "bracket" && !hasMatches && (
            <Button
              variant="filled"
              color="primary"
              size="small"
              onClick={() => setIsGenerateModalOpen(true)}
              icon={<Icon icon="lucide:wand-2" className="w-4 h-4" />}
            >
              Generate Bracket
            </Button>
          )}
        </div>

        {knockoutSubTab === "court" && (
          <ScheduleCourtView
            phaseId={phase.id}
            tournamentId={tournamentId}
            onMatchClick={setDetailMatchId}
            onEditMatch={setUpdateMatchId}
          />
        )}
        {knockoutSubTab === "bracket" && (
          <div className="bg-[var(--color-bg-secondary)] rounded-lg border border-[var(--color-border)] p-4">
            <KnockoutBracketView
              phaseId={phase.id}
              tournamentId={tournamentId}
              onMatchClick={setDetailMatchId}
              onEditMatch={setUpdateMatchId}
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
          isOpen={isGenerateModalOpen}
          onClose={() => setIsGenerateModalOpen(false)}
          phaseId={phase.id}
          onGenerate={handleGenerateBracket}
          isGenerating={generateBracket.isPending}
        />
      )}

      {renderContent()}
    </>
  );
};
