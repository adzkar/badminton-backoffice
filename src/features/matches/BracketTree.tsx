import { Icon } from "@iconify/react";
import { Button } from "@/components/button/Button";
import { Chip } from "@/components/chip/Chip";
import { Tooltip } from "@/components/tooltip/Tooltip";
import type { BracketRoundData, BracketMatchData } from "./type";
import { MATCH_STATUS_CONFIG } from "./type";
import { intlFormatDateWithTime } from "@/utils/date";

interface BracketTreeProps {
  rounds: BracketRoundData[];
  onMatchClick?: (matchId: string) => void;
  onSeedMatch?: (matchId: string) => void;
  onStartMatch?: (matchId: string) => void;
  onCompleteMatch?: (matchId: string) => void;
  onWalkoverMatch?: (matchId: string) => void;
  onCorrectScore?: (matchId: string) => void;
  onEditMatch?: (matchId: string) => void;
}

export const BracketTree = (props: BracketTreeProps) => {
  const {
    rounds,
    onMatchClick,
    onSeedMatch,
    onStartMatch,
    onCompleteMatch,
    onWalkoverMatch,
    onCorrectScore,
    onEditMatch,
  } = props;

  if (rounds.length === 0) {
    return <div className="text-center py-8 text-secondary">No bracket data available.</div>;
  }

  // Sort rounds by sequence descending (Final first, then Semifinal, etc.)
  const sortedRounds = [...rounds].sort((a, b) => b.sequence - a.sequence);

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-12 min-w-max px-4 py-8">
        {sortedRounds.map((round, roundIndex) => (
          <div key={round.id} className="flex flex-col">
            {/* Round Header */}
            <div className="text-center mb-6">
              <h3 className="font-semibold text-sm text-secondary uppercase tracking-wider">
                {round.name}
              </h3>
              <div className="mt-2 text-xs text-muted">
                {round.matches.length} match
                {round.matches.length !== 1 ? "es" : ""}
              </div>
            </div>

            {/* Matches Column */}
            <div
              className="flex flex-col flex-1 justify-around gap-8"
              style={{
                gap: `${Math.pow(2, roundIndex) * 1.5}rem`,
              }}
            >
              {round.matches.map((match, matchIndex) => (
                <BracketMatchCard
                  key={match.id}
                  match={match}
                  roundIndex={roundIndex}
                  isLastRound={roundIndex === sortedRounds.length - 1}
                  matchIndex={matchIndex}
                  totalMatchesInRound={round.matches.length}
                  onClick={() => onMatchClick?.(match.id)}
                  onSeed={() => onSeedMatch?.(match.id)}
                  onStart={() => onStartMatch?.(match.id)}
                  onComplete={() => onCompleteMatch?.(match.id)}
                  onWalkover={() => onWalkoverMatch?.(match.id)}
                  onCorrectScore={() => onCorrectScore?.(match.id)}
                  onEdit={() => onEditMatch?.(match.id)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface BracketMatchCardProps {
  match: BracketMatchData;
  roundIndex: number;
  isLastRound: boolean;
  matchIndex: number;
  totalMatchesInRound: number;
  onClick?: () => void;
  onSeed?: () => void;
  onStart?: () => void;
  onComplete?: () => void;
  onWalkover?: () => void;
  onCorrectScore?: () => void;
  onEdit?: () => void;
}

const BracketMatchCard = (props: BracketMatchCardProps) => {
  const {
    match,
    roundIndex,
    isLastRound,
    onClick,
    onSeed,
    onStart,
    onComplete,
    onWalkover,
    onCorrectScore,
    onEdit,
  } = props;

  const hasPairA = !!match.pair_a;
  const hasPairB = !!match.pair_b;
  const isEmpty = !hasPairA && !hasPairB;
  const status = match.status ?? "pending";
  const statusConfig = MATCH_STATUS_CONFIG[status];

  // Calculate connector line styles based on round index
  const connectorHeight = `${Math.pow(2, roundIndex) * 3}rem`;

  return (
    <div className="relative flex items-center">
      {/* UEFA-style Connector lines to next round */}
      {!isLastRound && match.next_match_id && (
        <div className="absolute right-[-48px] top-1/2 w-12 flex items-center">
          {/* Horizontal line */}
          <div className="flex-1 h-px bg-border" />
          {/* Vertical connector - up or down based on match index */}
          <div
            className="absolute right-0 w-px bg-border"
            style={{
              height: connectorHeight,
              top: `calc(50% - ${connectorHeight})`,
            }}
          >
            {/* The other half of the connector going the opposite direction */}
            <div
              className="absolute w-px bg-border"
              style={{
                height: `calc(${connectorHeight} * 2)`,
                top: `calc(-1 * ${connectorHeight})`,
              }}
            />
          </div>
        </div>
      )}

      {/* Match Card - UEFA Style */}
      <div
        className={`
          w-56 bg-secondary rounded-xl border overflow-hidden
          transition-all duration-200
          ${isEmpty ? "border-dashed border-muted" : "border-default hover:border-accent hover:shadow-lg"}
        `}
      >
        {/* Match Header with Status */}
        <div className="flex items-center justify-between px-3 py-2 bg-tertiary border-b border-default">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-secondary">Match</span>
            <span className="text-xs text-muted font-mono">#{match.id.slice(-4)}</span>
          </div>
          <Chip color={statusConfig.color} size="sm">
            {statusConfig.label}
          </Chip>
        </div>

        {/* Match Content - UEFA Style with Teams */}
        <div className="p-3 space-y-2" onClick={onClick}>
          {/* Pair A Row */}
          <div
            className={`
              flex items-center gap-3 py-2 px-2 rounded-lg transition-colors
              ${match.winner_id === match.pair_a?.id ? "bg-success/10" : "hover:bg-tertiary/50"}
            `}
          >
            {hasPairA ? (
              <>
                <div className="flex-shrink-0">
                  {match.winner_id === match.pair_a?.id ? (
                    <Icon icon="lucide:trophy" className="w-4 h-4 text-success" />
                  ) : (
                    <span className="w-4 h-4 rounded-full bg-accent/20 flex items-center justify-center text-xs font-medium">
                      A
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{match.pair_a?.player_1.name}</div>
                  <div className="text-sm text-secondary truncate">
                    {match.pair_a?.player_2.name}
                  </div>
                </div>
                {match.winner_id === match.pair_a?.id && match.winner_score != null && (
                  <div className="text-sm font-bold text-success">{match.winner_score}</div>
                )}
                {match.winner_id &&
                  match.winner_id !== match.pair_a?.id &&
                  match.loser_score != null && (
                    <div className="text-sm font-medium text-secondary">{match.loser_score}</div>
                  )}
              </>
            ) : (
              <div className="flex items-center gap-3 text-muted w-full">
                <span className="w-4 h-4 rounded-full bg-tertiary flex items-center justify-center text-xs">
                  ?
                </span>
                <span className="italic text-sm">Waiting for opponent...</span>
              </div>
            )}
          </div>

          {/* VS Divider */}
          <div className="flex items-center gap-2">
            <div className="flex-1 border-t border-default" />
            <span className="text-xs text-muted font-medium">VS</span>
            <div className="flex-1 border-t border-default" />
          </div>

          {/* Pair B Row */}
          <div
            className={`
              flex items-center gap-3 py-2 px-2 rounded-lg transition-colors
              ${match.winner_id === match.pair_b?.id ? "bg-success/10" : "hover:bg-tertiary/50"}
            `}
          >
            {hasPairB ? (
              <>
                <div className="flex-shrink-0">
                  {match.winner_id === match.pair_b?.id ? (
                    <Icon icon="lucide:trophy" className="w-4 h-4 text-success" />
                  ) : (
                    <span className="w-4 h-4 rounded-full bg-accent/20 flex items-center justify-center text-xs font-medium">
                      B
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{match.pair_b?.player_1.name}</div>
                  <div className="text-sm text-secondary truncate">
                    {match.pair_b?.player_2.name}
                  </div>
                </div>
                {match.winner_id === match.pair_b?.id && match.winner_score != null && (
                  <div className="text-sm font-bold text-success">{match.winner_score}</div>
                )}
                {match.winner_id &&
                  match.winner_id !== match.pair_b?.id &&
                  match.loser_score != null && (
                    <div className="text-sm font-medium text-secondary">{match.loser_score}</div>
                  )}
              </>
            ) : (
              <div className="flex items-center gap-3 text-muted w-full">
                <span className="w-4 h-4 rounded-full bg-tertiary flex items-center justify-center text-xs">
                  ?
                </span>
                <span className="italic text-sm">Waiting for opponent...</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer - Court & Schedule Info */}
        {(match.court || match.scheduled_at) && (
          <div className="px-3 py-2 bg-tertiary/50 border-t border-default flex flex-col gap-3 text-xs text-secondary">
            {match.court && (
              <div className="flex items-center gap-1">
                <Icon icon="lucide:map-pin" className="w-3 h-3" />
                <span className="truncate max-w-full">{match.court.name}</span>
              </div>
            )}
            {match.scheduled_at && (
              <div className="flex items-center gap-1">
                <Icon icon="lucide:clock" className="w-3 h-3" />
                <span>{intlFormatDateWithTime(new Date(match.scheduled_at), "en-US")}</span>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons - Like MatchesList */}
        <div className="px-2 py-2 bg-tertiary border-t border-default flex items-center justify-end gap-1">
          {/* Start Match */}
          {status === "pending" && onStart && hasPairA && hasPairB && (
            <Tooltip id={`start-match-${match.id}`} content="Start match">
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:play" className="w-4 h-4 text-success" />}
                aria-label="Start match"
                onClick={(e) => {
                  e.stopPropagation();
                  onStart();
                }}
              />
            </Tooltip>
          )}

          {/* Complete Match */}
          {status === "ongoing" && onComplete && (
            <Tooltip id={`complete-match-${match.id}`} content="Complete match">
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:check-circle" className="w-4 h-4 text-success" />}
                aria-label="Complete match"
                onClick={(e) => {
                  e.stopPropagation();
                  onComplete();
                }}
              />
            </Tooltip>
          )}

          {/* Walkover */}
          {(status === "pending" || status === "ongoing") && onWalkover && hasPairA && hasPairB && (
            <Tooltip id={`walkover-match-${match.id}`} content="Walkover">
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:flag" className="w-4 h-4" />}
                aria-label="Walkover match"
                onClick={(e) => {
                  e.stopPropagation();
                  onWalkover();
                }}
              />
            </Tooltip>
          )}

          {/* Correct Score */}
          {status === "completed" && onCorrectScore && (
            <Tooltip id={`correct-score-${match.id}`} content="Correct score">
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:edit-3" className="w-4 h-4" />}
                aria-label="Correct score"
                onClick={(e) => {
                  e.stopPropagation();
                  onCorrectScore();
                }}
              />
            </Tooltip>
          )}

          {/* Seed Match */}
          {isEmpty && onSeed && (
            <Tooltip id={`seed-match-${match.id}`} content="Seed match">
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:git-branch" className="w-4 h-4" />}
                aria-label="Seed match"
                onClick={(e) => {
                  e.stopPropagation();
                  onSeed();
                }}
              />
            </Tooltip>
          )}

          {/* Edit Match */}
          {status === "pending" && onEdit && (
            <Tooltip id={`edit-match-${match.id}`} content="Edit match">
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:edit" className="w-4 h-4" />}
                aria-label="Edit match"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
              />
            </Tooltip>
          )}

          {/* View Detail */}
          {onClick && (
            <Tooltip id={`view-detail-${match.id}`} content="View detail">
              <Button
                variant="text"
                color="other"
                size="small"
                icon={<Icon icon="lucide:info" className="w-4 h-4" />}
                aria-label="View detail"
                onClick={(e) => {
                  e.stopPropagation();
                  onClick();
                }}
              />
            </Tooltip>
          )}
        </div>
      </div>
    </div>
  );
};
