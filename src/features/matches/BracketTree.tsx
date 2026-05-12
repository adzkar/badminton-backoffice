import { Fragment } from "react";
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

// Approximate rendered card height in px (header + content + footer + actions)
const CARD_HEIGHT_PX = 236;
// Gap base unit in px (1.5rem = 24px, matches the gap formula)
const GAP_BASE_PX = 24;
// Horizontal stub length on each side of the connector
const STUB_PX = 24;

interface BracketConnectorColumnProps {
  /** Number of matches in the LEFT (source) round */
  sourceMatchCount: number;
  /** roundIndex of the LEFT (source) round */
  roundIndex: number;
}

const BracketConnectorColumn = ({ sourceMatchCount, roundIndex }: BracketConnectorColumnProps) => {
  const gap = Math.pow(2, roundIndex) * GAP_BASE_PX;
  const pairCount = Math.floor(sourceMatchCount / 2);

  // Full height of the source column (cards + gaps between them)
  const columnHeight = sourceMatchCount * CARD_HEIGHT_PX + (sourceMatchCount - 1) * gap;

  // Height each pair occupies: 2 cards + 1 gap between them
  const pairSpan = 2 * CARD_HEIGHT_PX + gap;
  // Gap between consecutive pairs
  const pairGap =
    columnHeight > pairSpan
      ? (columnHeight - pairCount * pairSpan) / Math.max(pairCount - 1, 1)
      : 0;

  const svgWidth = STUB_PX * 2 + 1; // stubs on both sides + 1px for vertical line
  const svgHeight = columnHeight;

  return (
    <svg
      width={svgWidth}
      height={svgHeight}
      className="flex-shrink-0 overflow-visible"
      style={{ marginTop: "68px" }} // offset matches round header height: text-sm(20) + mt-2(8) + text-xs(16) + mb-6(24)
    >
      {Array.from({ length: pairCount }).map((_, pairIdx) => {
        const pairTop = pairIdx * (pairSpan + pairGap);
        // Midpoint of first card in pair
        const y1 = pairTop + CARD_HEIGHT_PX / 2;
        // Midpoint of second card in pair
        const y2 = pairTop + CARD_HEIGHT_PX + gap + CARD_HEIGHT_PX / 2;
        // Midpoint between y1 and y2 → where the line meets the next-round card
        const yMid = (y1 + y2) / 2;
        const x = svgWidth - 1; // right edge (vertical line x)

        return (
          <g key={pairIdx} stroke="var(--color-border, #e2e8f0)" strokeWidth="1.5" fill="none">
            {/* Stub right from card 1 */}
            <line x1={0} y1={y1} x2={x} y2={y1} />
            {/* Stub right from card 2 */}
            <line x1={0} y1={y2} x2={x} y2={y2} />
            {/* Vertical bridge */}
            <line x1={x} y1={y1} x2={x} y2={y2} />
            {/* Stub right toward next-round card */}
            <line x1={x} y1={yMid} x2={svgWidth + STUB_PX} y2={yMid} />
          </g>
        );
      })}
    </svg>
  );
};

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

  // Sort rounds by sequence ascending (R1/QF/SF first, Final on the right)
  const sortedRounds = [...rounds].sort((a, b) => a.sequence - b.sequence);

  // Compute the cumulative paddingTop for each round so its first card is
  // vertically centered relative to the pair of cards that feed into it.
  // At round i, offset = sum over j=0..i-1 of (CARD_HEIGHT_PX + gap(j)) / 2
  const roundPaddingTop = sortedRounds.map((_, i) => {
    let offset = 0;
    for (let j = 0; j < i; j++) {
      const gap = Math.pow(2, j) * GAP_BASE_PX;
      offset += (CARD_HEIGHT_PX + gap) / 2;
    }
    return offset;
  });

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex items-start min-w-max px-4 py-8">
        {sortedRounds.map((round, roundIndex) => (
          <Fragment key={round.id}>
            <div className="flex flex-col flex-shrink-0">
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
                className="flex flex-col"
                style={{
                  gap: `${Math.pow(2, roundIndex) * 1.5}rem`,
                  paddingTop: `${roundPaddingTop[roundIndex]}px`,
                }}
              >
                {round.matches.map((match) => (
                  <BracketMatchCard
                    key={match.id}
                    match={match}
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

            {/* Connector column between this round and the next */}
            {roundIndex < sortedRounds.length - 1 && round.matches.length > 1 && (
              <BracketConnectorColumn
                key={`connector-${round.id}`}
                sourceMatchCount={round.matches.length}
                roundIndex={roundIndex}
              />
            )}

            {/* Spacer between last connector stub and next round column */}
            {roundIndex < sortedRounds.length - 1 && (
              <div key={`spacer-${round.id}`} className="w-6 flex-shrink-0" />
            )}
          </Fragment>
        ))}
      </div>
    </div>
  );
};

interface BracketMatchCardProps {
  match: BracketMatchData;
  onClick?: () => void;
  onSeed?: () => void;
  onStart?: () => void;
  onComplete?: () => void;
  onWalkover?: () => void;
  onCorrectScore?: () => void;
  onEdit?: () => void;
}

const BracketMatchCard = (props: BracketMatchCardProps) => {
  const { match, onClick, onSeed, onStart, onComplete, onWalkover, onCorrectScore, onEdit } = props;

  const hasPairA = !!match.pair_a;
  const hasPairB = !!match.pair_b;
  const isEmpty = !hasPairA && !hasPairB;
  const status = match.status ?? "pending";
  const statusConfig = MATCH_STATUS_CONFIG[status];

  return (
    <div className="relative">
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
