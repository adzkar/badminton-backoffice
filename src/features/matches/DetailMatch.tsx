import { Icon } from "@iconify/react";
import { Dialog } from "@/components/dialog/Dialog";
import { Chip } from "@/components/chip/Chip";
import { Button } from "@/components/button/Button";
import { useGetMatch } from "@/services/matches";
import { intlFormatDateWithTime } from "@/utils/date";
import { MATCH_STATUS_CONFIG } from "./type";
import { INTL_LOCALE, useLocale, useMessages } from "@/i18n/locale";
import { matchActions } from "@/i18n/messages/matchActions";
import { matchForms } from "@/i18n/messages/matchForms";
import { matches } from "@/i18n/messages/matches";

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
  const { locale } = useLocale();
  const t = useMessages(matchForms);
  const { assignPairs, tbd } = useMessages(matches);
  const formatDate = (value: string) =>
    intlFormatDateWithTime(new Date(value), INTL_LOCALE[locale]);
  // Pair A's score first, as `ScheduleMatchCard` shows it.
  const isPairAWinner = match?.winner_id === match?.pair_a?.id;

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.detail.title} className="min-w-150">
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
              <span className="text-secondary">{t.detail.status}</span>
              <Chip color={MATCH_STATUS_CONFIG[match.status]?.color || "neutral"}>
                {statusLabels[match.status] || match.status || t.detail.unknownStatus}
              </Chip>
            </div>

            {/* Players */}
            <div className="bg-tertiary rounded-lg p-4">
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <Icon icon="lucide:users" className="w-4 h-4" />
                {t.detail.players}
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-secondary mb-1">{assignPairs.pairA}</p>
                  <p className="font-medium">
                    {match.pair_a?.player_1?.name ?? tbd} & {match.pair_a?.player_2?.name ?? tbd}
                  </p>
                  <p className="text-xs text-secondary">
                    {match.pair_a?.player_1?.community?.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-secondary mb-1">{assignPairs.pairB}</p>
                  <p className="font-medium">
                    {match.pair_b?.player_1?.name ?? tbd} & {match.pair_b?.player_2?.name ?? tbd}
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
                <span className="text-secondary">{t.detail.score}</span>
                <span className="font-mono font-bold text-lg">
                  {isPairAWinner
                    ? `${match.winner_score} - ${match.loser_score}`
                    : `${match.loser_score} - ${match.winner_score}`}
                </span>
              </div>
            )}

            {/* Schedule */}
            <div className="flex items-center justify-between">
              <span className="text-secondary">{t.detail.scheduled}</span>
              <span>
                {match.scheduled_at ? formatDate(match.scheduled_at) : t.detail.notScheduled}
              </span>
            </div>

            {/* Court */}
            <div className="flex items-center justify-between">
              <span className="text-secondary">{t.court}</span>
              <span>{match.court?.name || t.detail.notAssigned}</span>
            </div>

            {/* Round */}
            <div className="flex items-center justify-between">
              <span className="text-secondary">{t.round}</span>
              <span>{match.round_id?.name ?? "—"}</span>
            </div>

            {/* Shuttles */}
            <div className="flex items-center justify-between">
              <span className="text-secondary">{t.shuttlesUsed}</span>
              <span>{match.shuttles_used || 0}</span>
            </div>

            {/* Timestamps */}
            <div className="pt-4 border-t border-default text-xs text-secondary space-y-1">
              <div className="flex justify-between">
                <span>{t.detail.createdAt}</span>
                <span>{formatDate(match.created_at)}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.detail.updatedAt}</span>
                <span>{formatDate(match.updated_at)}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center text-secondary">{t.detail.notFound}</div>
        )}

        <div className="flex justify-end mt-6">
          <Button variant="outlined" onClick={onClose}>
            {t.detail.close}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
