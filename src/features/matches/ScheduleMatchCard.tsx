import { Icon } from "@iconify/react";
import { Button } from "@/components/button/Button";
import { Chip } from "@/components/chip/Chip";
import { Tooltip } from "@/components/tooltip/Tooltip";
import { intlFormatDateWithTime } from "@/utils/date";
import type { MatchListItem } from "@/types/matches";
import { MATCH_STATUS_CONFIG } from "./type";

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
}

export const ScheduleMatchCard = (props: ScheduleMatchCardProps) => {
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
  } = props;

  const statusCfg = MATCH_STATUS_CONFIG[match.status];

  const pairAName = match.pair_a
    ? `${match.pair_a.player_1?.name ?? "?"} / ${match.pair_a.player_2?.name ?? "?"}`
    : "TBD";
  const pairBName = match.pair_b
    ? `${match.pair_b.player_1?.name ?? "?"} / ${match.pair_b.player_2?.name ?? "?"}`
    : "TBD";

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
          {statusCfg?.label ?? match.status}
        </Chip>
        {match.scheduled_at && !compact && (
          <span className="text-xs text-[var(--color-text-tertiary)]">
            {intlFormatDateWithTime(new Date(match.scheduled_at), "en")}
          </span>
        )}
      </div>

      {/* Players */}
      <div className="text-sm">
        <div className="flex items-center justify-between gap-1">
          <div>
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
          <div>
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
        <div className="flex items-center gap-2 text-xs text-[var(--color-text-tertiary)]">
          {groupName && (
            <span className="flex items-center gap-1">
              <Icon icon="lucide:layout-grid" className="w-3 h-3" />
              {groupName}
            </span>
          )}
          {match.round_id?.name && (
            <span className="flex items-center gap-1">
              <Icon icon="lucide:git-branch" className="w-3 h-3" />
              {match.round_id.name}
            </span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 pt-1 border-t border-[var(--color-border)]">
        {match.status === "pending" && onStartMatch && (
          <Tooltip id={`sched-start-${match.id}`} content="Start match">
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:play" className="w-3.5 h-3.5" />}
              aria-label="Start match"
              onClick={() => onStartMatch(match.id)}
            />
          </Tooltip>
        )}
        {match.status === "ongoing" && onCompleteMatch && (
          <Tooltip id={`sched-complete-${match.id}`} content="Complete match">
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:check-circle" className="w-3.5 h-3.5" />}
              aria-label="Complete match"
              onClick={() => onCompleteMatch(match.id)}
            />
          </Tooltip>
        )}
        {(match.status === "pending" || match.status === "ongoing") && onWalkoverMatch && (
          <Tooltip id={`sched-walkover-${match.id}`} content="Walkover">
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:flag" className="w-3.5 h-3.5" />}
              aria-label="Walkover"
              onClick={() => onWalkoverMatch(match.id)}
            />
          </Tooltip>
        )}
        {match.status === "completed" && onCorrectScore && (
          <Tooltip id={`sched-correct-${match.id}`} content="Correct score">
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:edit-3" className="w-3.5 h-3.5" />}
              aria-label="Correct score"
              onClick={() => onCorrectScore(match.id)}
            />
          </Tooltip>
        )}
        {(!match.pair_a || !match.pair_b) && onSeedMatch && (
          <Tooltip id={`sched-seed-${match.id}`} content="Seed match">
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:git-branch" className="w-3.5 h-3.5" />}
              aria-label="Seed match"
              onClick={() => onSeedMatch(match.id)}
            />
          </Tooltip>
        )}
        {match.pair_a && onUnseedMatchA && (
          <Tooltip id={`sched-unseed-a-${match.id}`} content="Unseed pair A">
            <Button
              variant="text"
              color="danger"
              size="small"
              icon={<Icon icon="lucide:user-x" className="w-3.5 h-3.5" />}
              aria-label="Unseed pair A"
              onClick={() => onUnseedMatchA(match.id)}
            />
          </Tooltip>
        )}
        {match.pair_b && onUnseedMatchB && (
          <Tooltip id={`sched-unseed-b-${match.id}`} content="Unseed pair B">
            <Button
              variant="text"
              color="danger"
              size="small"
              icon={<Icon icon="lucide:user-x" className="w-3.5 h-3.5" />}
              aria-label="Unseed pair B"
              onClick={() => onUnseedMatchB(match.id)}
            />
          </Tooltip>
        )}
        {(match.scheduled_at || match.court) && onClearScheduleMatch && (
          <Tooltip id={`sched-clear-schedule-${match.id}`} content="Clear schedule">
            <Button
              variant="text"
              color="danger"
              size="small"
              icon={<Icon icon="lucide:calendar-x" className="w-3.5 h-3.5" />}
              aria-label="Clear schedule"
              onClick={() => onClearScheduleMatch(match.id)}
            />
          </Tooltip>
        )}
        {(match.status === "completed" || match.status === "walkover") && onResetMatch && (
          <Tooltip id={`sched-reset-${match.id}`} content="Reset match">
            <Button
              variant="text"
              color="danger"
              size="small"
              icon={<Icon icon="lucide:rotate-ccw" className="w-3.5 h-3.5" />}
              aria-label="Reset match"
              onClick={() => onResetMatch(match.id)}
            />
          </Tooltip>
        )}
        {match.status === "pending" && onEditMatch && (
          <Tooltip id={`sched-edit-${match.id}`} content="Edit">
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:edit" className="w-3.5 h-3.5" />}
              aria-label="Edit match"
              onClick={() => onEditMatch(match.id)}
            />
          </Tooltip>
        )}
        {onViewDetail && (
          <Tooltip id={`sched-view-${match.id}`} content="View detail">
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:info" className="w-3.5 h-3.5" />}
              aria-label="View detail"
              onClick={() => onViewDetail(match.id)}
            />
          </Tooltip>
        )}
      </div>
    </div>
  );
};
