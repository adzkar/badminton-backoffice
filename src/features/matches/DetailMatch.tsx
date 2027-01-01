import { Icon } from "@iconify/react";
import { Dialog } from "@/components/dialog/Dialog";
import { Chip } from "@/components/chip/Chip";
import { Button } from "@/components/button/Button";
import { useGetMatch } from "@/services/matches";
import { intlFormatDateWithTime } from "@/utils/date";
import { MATCH_STATUS_CONFIG } from "./type";
import { useMessages } from "@/i18n/locale";
import { matchActions } from "@/i18n/messages/matchActions";

interface DetailMatchProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const DetailMatch = (props: DetailMatchProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { data: matchData, isLoading } = useGetMatch(tournamentId, id);
  const match = matchData?.data;
  const statusLabels = useMessages(matchActions).status;

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Match Detail" className="min-w-150">
      <div className="py-4">
        {isLoading ? (
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-tertiary rounded w-3/4" />
            <div className="h-4 bg-tertiary rounded w-1/2" />
            <div className="h-4 bg-tertiary rounded w-2/3" />
          </div>
        ) : match ? (
          <div className="space-y-4">
            {/* Status */}
            <div className="flex items-center justify-between">
              <span className="text-secondary">Status</span>
              <Chip color={MATCH_STATUS_CONFIG[match.status]?.color || "neutral"}>
                {statusLabels[match.status] || match.status || "Unknown"}
              </Chip>
            </div>

            {/* Players */}
            <div className="bg-tertiary rounded-lg p-4">
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <Icon icon="lucide:users" className="w-4 h-4" />
                Players
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-secondary mb-1">Pair A</p>
                  <p className="font-medium">
                    {match.pair_a?.player_1?.name ?? "TBD"} &{" "}
                    {match.pair_a?.player_2?.name ?? "TBD"}
                  </p>
                  <p className="text-xs text-secondary">
                    {match.pair_a?.player_1?.community?.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-secondary mb-1">Pair B</p>
                  <p className="font-medium">
                    {match.pair_b?.player_1?.name ?? "TBD"} &{" "}
                    {match.pair_b?.player_2?.name ?? "TBD"}
                  </p>
                  <p className="text-xs text-secondary">
                    {match.pair_b?.player_1?.community?.name}
                  </p>
                </div>
              </div>
            </div>

            {/* Score */}
            {match.winner_score !== null && (
              <div className="flex items-center justify-between">
                <span className="text-secondary">Score</span>
                <span className="font-mono font-bold text-lg">
                  {match.winner_score} - {match.loser_score}
                </span>
              </div>
            )}

            {/* Schedule */}
            <div className="flex items-center justify-between">
              <span className="text-secondary">Scheduled</span>
              <span>
                {match.scheduled_at
                  ? intlFormatDateWithTime(new Date(match.scheduled_at), "en")
                  : "Not scheduled"}
              </span>
            </div>

            {/* Court */}
            <div className="flex items-center justify-between">
              <span className="text-secondary">Court</span>
              <span>{match.court?.name || "Not assigned"}</span>
            </div>

            {/* Round */}
            <div className="flex items-center justify-between">
              <span className="text-secondary">Round</span>
              <span>{match.round_id?.name ?? "—"}</span>
            </div>

            {/* Shuttles */}
            <div className="flex items-center justify-between">
              <span className="text-secondary">Shuttles Used</span>
              <span>{match.shuttles_used || 0}</span>
            </div>

            {/* Timestamps */}
            <div className="pt-4 border-t border-default text-xs text-secondary space-y-1">
              <div className="flex justify-between">
                <span>Created</span>
                <span>{intlFormatDateWithTime(new Date(match.created_at), "en")}</span>
              </div>
              <div className="flex justify-between">
                <span>Updated</span>
                <span>{intlFormatDateWithTime(new Date(match.updated_at), "en")}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center text-secondary">Match not found</div>
        )}

        <div className="flex justify-end mt-6">
          <Button variant="outlined" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
