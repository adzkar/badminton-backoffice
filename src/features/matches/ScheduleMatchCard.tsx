import { memo } from "react";
import { Icon } from "@iconify/react";
import { Chip } from "@/components/chip/Chip";
import { intlFormatDateWithTime } from "@/utils/date";
import { formatPairLabel } from "@/utils/pair";
import type { MatchListItem } from "@/types/matches";
import { MATCH_STATUS_CONFIG } from "./type";
import { MatchActions } from "./MatchActions";
import { ShortRestLabel } from "./ShortRestLabel";
import { INTL_LOCALE, useLocale, useMessages } from "@/i18n/locale";
import { matchActions } from "@/i18n/messages/matchActions";
import { matches as matchMessages } from "@/i18n/messages/matches";

interface ScheduleMatchCardProps {
  match: MatchListItem;
  onViewDetail?: (id: string) => void;
  onStartMatch?: (id: string) => void;
  onCompleteMatch?: (id: string) => void;
  onWalkoverMatch?: (id: string) => void;
  onCorrectScore?: (id: string) => void;
  onSeedMatch?: (id: string) => void;
  onUnseedMatchA?: (id: string) => void;
  onUnseedMatchB?: (id: string) => void;
  onResetMatch?: (id: string) => void;
  onClearScheduleMatch?: (id: string) => void;
  onEditMatch?: (id: string) => void;
  compact?: boolean;
  /** Short rest text from `getShortRestLabels`; shown in every layout, `compact` included. */
  shortRest?: string;
}

/**
 * One match card on the Schedule (by court or by group) with its status, pairs, score and
 * `MatchActions`.
 *
 * Memoized: with stable handlers (`useMatchActions` `cardActions`, state setters) and
 * structural sharing from the polled match query, unchanged cards skip re-renders on each
 * background refetch. Pass stable callbacks, not inline arrows, or every card re-renders.
 */
export const ScheduleMatchCard = memo(function ScheduleMatchCard(props: ScheduleMatchCardProps) {
  const {
    match,
    onViewDetail,
    onStartMatch,
    onCompleteMatch,
    onWalkoverMatch,
    onCorrectScore,
    onSeedMatch,
    onUnseedMatchA,
    onUnseedMatchB,
    onResetMatch,
    onClearScheduleMatch,
    onEditMatch,
    compact = false,
    shortRest,
  } = props;

  const statusCfg = MATCH_STATUS_CONFIG[match.status];
  const statusLabels = useMessages(matchActions).status;
  const { locale } = useLocale();
  const { tbd } = useMessages(matchMessages);

  const pairAName = formatPairLabel(match.pair_a, "?", tbd);
  const pairBName = formatPairLabel(match.pair_b, "?", tbd);

  const communityAName = match.pair_a?.player_1?.community?.name ?? null;
  const communityBName = match.pair_b?.player_1?.community?.name ?? null;

  const isPairAWinner = match.winner_id === match.pair_a?.id;
  const hasScore = match.winner_score !== null && match.loser_score !== null;
  const leftScore = hasScore ? (isPairAWinner ? match.winner_score : match.loser_score) : null;
  const rightScore = hasScore ? (isPairAWinner ? match.loser_score : match.winner_score) : null;

  const groupName = match.pair_a?.group?.name ?? null;

  return (
    <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg p-3 flex flex-col gap-2 hover:border-[var(--color-border-hover)] transition-colors">
      {/* Header row: status + time */}
      <div className="flex items-center justify-between gap-2">
        <Chip color={statusCfg?.color ?? "neutral"} size="sm">
          {statusLabels[match.status] ?? match.status}
        </Chip>
        {match.scheduled_at && !compact && (
          <span className="text-xs text-[var(--color-text-tertiary)]">
            {intlFormatDateWithTime(new Date(match.scheduled_at), INTL_LOCALE[locale])}
          </span>
        )}
      </div>

      {shortRest && <ShortRestLabel detail={shortRest} />}

      {/* Players */}
      <div className="text-sm">
        <div className="flex items-center justify-between gap-1">
          <div className="min-w-0 wrap-anywhere">
            <span
              className={
                match.winner_id === match.pair_a?.id
                  ? "font-semibold text-[var(--color-accent)]"
                  : ""
              }
            >
              {pairAName}
            </span>
            {communityAName && (
              <span className="text-xs text-[var(--color-text-tertiary)] ml-2">
                {communityAName}
              </span>
            )}
          </div>
          {hasScore && (
            <span className="font-mono text-xs font-semibold tabular-nums">{leftScore}</span>
          )}
        </div>
        <div className="flex items-center justify-between gap-1 mt-0.5">
          <div className="min-w-0 wrap-anywhere">
            <span
              className={
                match.winner_id === match.pair_b?.id
                  ? "font-semibold text-[var(--color-accent)]"
                  : ""
              }
            >
              {pairBName}
            </span>
            {communityBName && (
              <span className="text-xs text-[var(--color-text-tertiary)] ml-2">
                {communityBName}
              </span>
            )}
          </div>
          {hasScore && (
            <span className="font-mono text-xs font-semibold tabular-nums">{rightScore}</span>
          )}
        </div>
      </div>

      {/* Meta row: group + round */}
      {!compact && (groupName || match.round_id?.name) && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-tertiary)]">
          {groupName && (
            <span className="flex min-w-0 items-center gap-1 wrap-anywhere">
              <Icon icon="lucide:layout-grid" className="w-3 h-3 shrink-0" />
              {groupName}
            </span>
          )}
          {match.round_id?.name && (
            <span className="flex min-w-0 items-center gap-1 wrap-anywhere">
              <Icon icon="lucide:git-branch" className="w-3 h-3 shrink-0" />
              {match.round_id.name}
            </span>
          )}
        </div>
      )}

      <div className="pt-2 border-t border-[var(--color-border)]">
        <MatchActions
          match={match}
          onStartMatch={onStartMatch}
          onCompleteMatch={onCompleteMatch}
          onWalkoverMatch={onWalkoverMatch}
          onCorrectScore={onCorrectScore}
          onSeedMatch={onSeedMatch}
          onUnseedMatchA={onUnseedMatchA}
          onUnseedMatchB={onUnseedMatchB}
          onResetMatch={onResetMatch}
          onClearScheduleMatch={onClearScheduleMatch}
          onEditMatch={onEditMatch}
          onViewDetail={onViewDetail}
        />
      </div>
    </div>
  );
});
