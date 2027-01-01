import { Fragment } from "react";
import { Icon } from "@iconify/react";
import { Chip } from "@/components/chip/Chip";
import type { BracketRoundData, BracketMatchData } from "./type";
import { MATCH_STATUS_CONFIG } from "./type";
import { intlFormatDateWithTime } from "@/utils/date";
import { formatPairLabel } from "@/utils/pair";
import { MatchActions } from "./MatchActions";
import { ShortRestLabel } from "./ShortRestLabel";
import type { MatchCardActions } from "./useMatchActions";
import { useIsSmallerThanDesktop } from "@/hooks/useScreenSize";
import { INTL_LOCALE, useLocale, useMessages } from "@/i18n/locale";
import { matchActions } from "@/i18n/messages/matchActions";
import { matchesPage } from "@/i18n/messages/matchesPage";
import { matches } from "@/i18n/messages/matches";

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
  /** Short rest text by match id, from `getShortRestLabels`. */
  shortRestLabels?: ReadonlyMap<string, string>;
}

// Each match in the first round occupies this many atomic rows.
// Must be even so the connector mid-point lands on a row boundary.
const UNIT_ROWS = 2;

/**
 * Knockout bracket of a phase. At `lg` and up it is a tree (one column per round with connectors);
 * below `lg` the rounds are stacked in sequence order with full-width match cards, so nothing
 * scrolls sideways. Only one of the two layouts is mounted.
 *
 * Pitfall: the tree places matches by array index, so pass rounds through `orderBracketMatches`.
 *
 * @example
 * <BracketTree rounds={orderBracketMatches(rounds)} {...cardActions} />
 */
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
    shortRestLabels,
  } = props;
  const isStacked = useIsSmallerThanDesktop();
  const t = useMessages(matchesPage).bracket;

  if (rounds.length === 0) {
    return <div className="text-center py-8 text-secondary">{t.noData}</div>;
  }

  const sortedRounds = [...rounds].sort((a, b) => a.sequence - b.sequence);
  const firstRoundMatchCount = sortedRounds[0].matches.length;
  // Total atomic rows = matches in first round × UNIT_ROWS
  const totalRows = firstRoundMatchCount * UNIT_ROWS;

  const renderCard = (match: BracketMatchData) => (
    <BracketMatchCard
      match={match}
      shortRest={shortRestLabels?.get(match.id)}
      onMatchClick={onMatchClick}
      onSeedMatch={onSeedMatch}
      onUnseedMatchA={onUnseedMatchA}
      onUnseedMatchB={onUnseedMatchB}
      onResetMatch={onResetMatch}
      onClearScheduleMatch={onClearScheduleMatch}
      onStartMatch={onStartMatch}
      onCompleteMatch={onCompleteMatch}
      onWalkoverMatch={onWalkoverMatch}
      onCorrectScore={onCorrectScore}
      onEditMatch={onEditMatch}
    />
  );

  if (isStacked) {
    return (
      <div className="space-y-8 py-2">
        {sortedRounds.map((round) => (
          <section key={round.id}>
            <div className="mb-3 text-center">
              <h3>
                <span className="block font-semibold text-sm text-secondary uppercase tracking-wider">
                  {round.name}
                </span>
              </h3>
              <div className="mt-1 text-xs text-muted">{t.matchCount(round.matches.length)}</div>
            </div>
            <ul className="space-y-3">
              {round.matches.map((match) => (
                <li key={match.id}>{renderCard(match)}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    );
  }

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
                    {t.matchCount(round.matches.length)}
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
                        {renderCard(match!)}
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

interface BracketMatchCardProps extends Partial<MatchCardActions> {
  match: BracketMatchData;
  shortRest?: string;
  onMatchClick?: (matchId: string) => void;
  onEditMatch?: (matchId: string) => void;
}

const BracketMatchCard = (props: BracketMatchCardProps) => {
  const { match, shortRest, onMatchClick, ...actions } = props;

  const hasPairA = !!match.pair_a;
  const hasPairB = !!match.pair_b;
  const isEmpty = !hasPairA || !hasPairB;
  const status = match.status ?? "pending";
  const statusConfig = MATCH_STATUS_CONFIG[status];
  const statusLabels = useMessages(matchActions).status;
  const { locale } = useLocale();
  const t = useMessages(matchesPage).bracket;
  const { tbd } = useMessages(matches);

  return (
    <div className="relative">
      {/* Match Card - UEFA Style */}
      <div
        className={`
          w-full lg:w-56 bg-secondary rounded-xl border overflow-hidden
          transition-all duration-200
          ${isEmpty ? "border-dashed border-muted" : "border-default hover:border-accent hover:shadow-lg"}
        `}
      >
        {/* Match Header with Status */}
        <div className="flex items-center justify-between px-3 py-2 bg-tertiary border-b border-default">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-secondary">{t.match}</span>
            <span className="text-xs text-muted font-mono">#{match.id.slice(-4)}</span>
          </div>
          <Chip color={statusConfig.color} size="sm">
            {statusLabels[status]}
          </Chip>
        </div>

        {shortRest && (
          <div className="px-3 pt-2">
            <ShortRestLabel detail={shortRest} />
          </div>
        )}

        {/* Match Content - UEFA Style with Teams */}
        <div className="p-3 space-y-2" onClick={() => onMatchClick?.(match.id)}>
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
                  <div className="text-sm font-medium wrap-anywhere lg:truncate">
                    {formatPairLabel(match.pair_a, tbd, tbd)}
                  </div>
                  <div className="text-xs text-muted wrap-anywhere lg:truncate">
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
                <span className="italic text-sm">{t.waiting}</span>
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
                  <div className="text-sm font-medium wrap-anywhere lg:truncate">
                    {formatPairLabel(match.pair_b, tbd, tbd)}
                  </div>
                  <div className="text-xs text-muted wrap-anywhere lg:truncate">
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
                <span className="italic text-sm">{t.waiting}</span>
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
                <span className="min-w-0 wrap-anywhere lg:truncate">{match.court.name}</span>
              </div>
            )}
            {match.scheduled_at && (
              <div className="flex items-center gap-1">
                <Icon icon="lucide:clock" className="w-3 h-3" />
                <span>
                  {intlFormatDateWithTime(new Date(match.scheduled_at), INTL_LOCALE[locale])}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="px-2 py-2 bg-tertiary border-t border-default">
          <MatchActions match={match} {...actions} onViewDetail={onMatchClick} />
        </div>
      </div>
    </div>
  );
};
