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
  onUnseedMatchA?: (matchId: string) => void;
  onUnseedMatchB?: (matchId: string) => void;
  onResetMatch?: (matchId: string) => void;
  onClearScheduleMatch?: (matchId: string) => void;
  onStartMatch?: (matchId: string) => void;
  onCompleteMatch?: (matchId: string) => void;
  onWalkoverMatch?: (matchId: string) => void;
  onCorrectScore?: (matchId: string) => void;
  onEditMatch?: (matchId: string) => void;
}

// Each match in the first round occupies this many atomic rows.
// Must be even so the connector mid-point lands on a row boundary.
const UNIT_ROWS = 2;

export const BracketTree = (props: BracketTreeProps) => {
  const {
    rounds,
    onMatchClick,
    onSeedMatch,
    onUnseedMatchA,
    onUnseedMatchB,
    onResetMatch,
    onClearScheduleMatch,
    onStartMatch,
    onCompleteMatch,
    onWalkoverMatch,
    onCorrectScore,
    onEditMatch,
  } = props;

  if (rounds.length === 0) {
    return <div className="text-center py-8 text-secondary">No bracket data available.</div>;
  }

  const sortedRounds = [...rounds].sort((a, b) => a.sequence - b.sequence);
  const firstRoundMatchCount = sortedRounds[0].matches.length;
  // Total atomic rows = matches in first round × UNIT_ROWS
  const totalRows = firstRoundMatchCount * UNIT_ROWS;

  return (
    <div className="overflow-x-auto pb-4 px-4 py-8">
      <table style={{ borderCollapse: "collapse", tableLayout: "fixed" }} className="min-w-max">
        {/* Column headers */}
        <thead>
          <tr>
            {sortedRounds.map((round, roundIndex) => (
              <Fragment key={round.id}>
                <th
                  className="text-center pb-4 font-semibold text-sm text-secondary uppercase tracking-wider"
                  style={{ width: "224px", padding: "0 0 16px 0" }}
                >
                  {round.name}
                  <div className="mt-1 text-xs text-muted font-normal normal-case tracking-normal">
                    {round.matches.length} match
                    {round.matches.length !== 1 ? "es" : ""}
                  </div>
                </th>
                {/* Connector column header — empty */}
                {roundIndex < sortedRounds.length - 1 && (
                  <th key={`conn-head-${round.id}`} style={{ width: "40px", padding: 0 }} />
                )}
              </Fragment>
            ))}
          </tr>
        </thead>

        <tbody>
          {Array.from({ length: totalRows }).map((_, rowIdx) => (
            <tr key={rowIdx} style={{ height: "20px" }}>
              {sortedRounds.map((round, roundIndex) => {
                // How many unit rows each match in this round spans
                const rowsPerMatch = UNIT_ROWS * Math.pow(2, roundIndex);
                // Which match occupies this row (if any starts here)
                const matchIndex = rowIdx / rowsPerMatch;
                const isMatchStart =
                  Number.isInteger(matchIndex) && matchIndex < round.matches.length;
                const match = isMatchStart ? round.matches[matchIndex] : null;

                const isLastRound = roundIndex === sortedRounds.length - 1;

                // Connector logic for each pair of source matches
                // A connector cell spans 2 * rowsPerMatch rows, starting at even pair boundaries
                const pairRowSpan = rowsPerMatch * 2;
                const isPairStart = rowIdx % pairRowSpan === 0;
                const pairIndex = rowIdx / pairRowSpan;
                const pairCount = Math.floor(round.matches.length / 2);
                const isConnectorStart = !isLastRound && isPairStart && pairIndex < pairCount;

                return (
                  <Fragment key={`round-${roundIndex}-row-${rowIdx}`}>
                    {/* Match cell: only rendered at the start row of each match */}
                    {isMatchStart ? (
                      <td
                        key={`match-${match!.id}`}
                        rowSpan={rowsPerMatch}
                        style={{ padding: "4px", verticalAlign: "middle" }}
                      >
                        <BracketMatchCard
                          match={match!}
                          onClick={() => onMatchClick?.(match!.id)}
                          onSeed={() => onSeedMatch?.(match!.id)}
                          onUnseedA={() => onUnseedMatchA?.(match!.id)}
                          onUnseedB={() => onUnseedMatchB?.(match!.id)}
                          onReset={() => onResetMatch?.(match!.id)}
                          onClearSchedule={() => onClearScheduleMatch?.(match!.id)}
                          onStart={() => onStartMatch?.(match!.id)}
                          onComplete={() => onCompleteMatch?.(match!.id)}
                          onWalkover={() => onWalkoverMatch?.(match!.id)}
                          onCorrectScore={() => onCorrectScore?.(match!.id)}
                          onEdit={() => onEditMatch?.(match!.id)}
                        />
                      </td>
                    ) : // Non-start rows of a match span are consumed — skip rendering
                    !isMatchStart && rowIdx % rowsPerMatch !== 0 ? null : (
                      <td key={`empty-${roundIndex}-${rowIdx}`} style={{ padding: "4px" }} />
                    )}

                    {/* Connector cell between this round and next */}
                    {!isLastRound &&
                      (isConnectorStart ? (
                        <td
                          key={`conn-${roundIndex}-${pairIndex}`}
                          rowSpan={pairRowSpan}
                          style={{
                            padding: 0,
                            position: "relative",
                            width: "40px",
                          }}
                        >
                          {/*
                            Draw a bracket connector:
                            Top match mid  → horizontal right → vertical down to bottom match mid
                            Bottom match mid → horizontal right → vertical up to top match mid
                            At mid-point: horizontal stub to the right
                          */}
                          {/* Top arm: right border from 25% to 50% */}
                          <div
                            className="absolute border-r border-default"
                            style={{
                              top: "25%",
                              bottom: "50%",
                              left: 0,
                              right: 0,
                            }}
                          />
                          {/* Bottom arm: right border from 50% to 75% */}
                          <div
                            className="absolute border-r border-default"
                            style={{
                              top: "50%",
                              bottom: "25%",
                              left: 0,
                              right: 0,
                            }}
                          />
                          {/* Top horizontal cap at 25% */}
                          <div
                            className="absolute border-t border-default"
                            style={{ top: "25%", left: 0, right: 0 }}
                          />
                          {/* Bottom horizontal cap at 75% */}
                          <div
                            className="absolute border-b border-default"
                            style={{ bottom: "25%", left: 0, right: 0 }}
                          />
                          {/* Outgoing stub at 50% toward next round */}
                          <div
                            className="absolute border-t border-default"
                            style={{ top: "50%", left: "50%", right: 0 }}
                          />
                        </td>
                      ) : // Non-start rows of connector span — skip
                      rowIdx % pairRowSpan !== 0 ? null : (
                        <td
                          key={`conn-skip-${roundIndex}-${rowIdx}`}
                          style={{ padding: 0, width: "40px" }}
                        />
                      ))}
                  </Fragment>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

interface BracketMatchCardProps {
  match: BracketMatchData;
  onClick?: () => void;
  onSeed?: () => void;
  onUnseedA?: () => void;
  onUnseedB?: () => void;
  onReset?: () => void;
  onClearSchedule?: () => void;
  onStart?: () => void;
  onComplete?: () => void;
  onWalkover?: () => void;
  onCorrectScore?: () => void;
  onEdit?: () => void;
}

const BracketMatchCard = (props: BracketMatchCardProps) => {
  const {
    match,
    onClick,
    onSeed,
    onUnseedA,
    onUnseedB,
    onReset,
    onClearSchedule,
    onStart,
    onComplete,
    onWalkover,
    onCorrectScore,
    onEdit,
  } = props;

  const hasPairA = !!match.pair_a;
  const hasPairB = !!match.pair_b;
  const isEmpty = !hasPairA || !hasPairB;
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
                      1
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {`${match.pair_a?.player_1?.name ?? "TBD"} / ${match.pair_a?.player_2?.name ?? "TBD"}`}
                  </div>
                  <div className="text-xs text-muted truncate">
                    {match.pair_a?.player_1?.community?.name}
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
                      2
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {`${match.pair_b?.player_1?.name ?? "TBD"} / ${match.pair_b?.player_2?.name ?? "TBD"}`}
                  </div>
                  <div className="text-xs text-muted truncate">
                    {match.pair_b?.player_1?.community?.name}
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

          {/* Unseed Pair A */}
          {hasPairA && onUnseedA && (
            <Tooltip id={`unseed-a-${match.id}`} content="Unseed pair A">
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:user-x" className="w-4 h-4" />}
                aria-label="Unseed pair A"
                onClick={(e) => {
                  e.stopPropagation();
                  onUnseedA();
                }}
              />
            </Tooltip>
          )}

          {/* Unseed Pair B */}
          {hasPairB && onUnseedB && (
            <Tooltip id={`unseed-b-${match.id}`} content="Unseed pair B">
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:user-x" className="w-4 h-4" />}
                aria-label="Unseed pair B"
                onClick={(e) => {
                  e.stopPropagation();
                  onUnseedB();
                }}
              />
            </Tooltip>
          )}

          {/* Clear Schedule */}
          {(match.scheduled_at || match.court) && onClearSchedule && (
            <Tooltip id={`clear-schedule-${match.id}`} content="Clear schedule">
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:calendar-x" className="w-4 h-4" />}
                aria-label="Clear schedule"
                onClick={(e) => {
                  e.stopPropagation();
                  onClearSchedule();
                }}
              />
            </Tooltip>
          )}

          {/* Reset Match */}
          {(status === "completed" || status === "walkover") && onReset && (
            <Tooltip id={`reset-match-${match.id}`} content="Reset match">
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:rotate-ccw" className="w-4 h-4" />}
                aria-label="Reset match"
                onClick={(e) => {
                  e.stopPropagation();
                  onReset();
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
