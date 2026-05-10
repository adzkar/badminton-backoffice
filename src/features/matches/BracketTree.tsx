import { Icon } from "@iconify/react";
import { Button } from "@/components/button/Button";
import { Chip } from "@/components/chip/Chip";
import type { BracketRoundData, BracketMatchData } from "./type";
import { MATCH_STATUS_CONFIG } from "./type";

interface BracketTreeProps {
  rounds: BracketRoundData[];
  onMatchClick?: (matchId: string) => void;
  onSeedMatch?: (matchId: string) => void;
}

export const BracketTree = (props: BracketTreeProps) => {
  const { rounds, onMatchClick, onSeedMatch } = props;

  if (rounds.length === 0) {
    return <div className="text-center py-8 text-secondary">No bracket data available.</div>;
  }

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-8 min-w-max px-4">
        {rounds.map((round, roundIndex) => (
          <div key={round.id} className="flex flex-col gap-4">
            <h3 className="font-semibold text-center text-sm sticky left-0 bg-secondary py-2 px-4 rounded">
              {round.name}
            </h3>
            <div className="flex flex-col gap-4 justify-center flex-1">
              {round.matches.map((match) => (
                <BracketMatchCard
                  key={match.id}
                  match={match}
                  roundIndex={roundIndex}
                  isLastRound={roundIndex === rounds.length - 1}
                  onClick={() => onMatchClick?.(match.id)}
                  onSeed={() => onSeedMatch?.(match.id)}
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
  onClick?: () => void;
  onSeed?: () => void;
}

const BracketMatchCard = (props: BracketMatchCardProps) => {
  const { match, roundIndex, isLastRound, onClick, onSeed } = props;

  const hasPairA = !!match.pair_a;
  const hasPairB = !!match.pair_b;
  const isEmpty = !hasPairA && !hasPairB;
  const status = match.status ?? "scheduled";
  const statusConfig = MATCH_STATUS_CONFIG[status];

  return (
    <div className="relative flex items-center">
      {/* Connector lines to next round */}
      {!isLastRound && match.next_match_id && (
        <div className="absolute right-[-32px] top-1/2 w-8 h-px bg-border">
          <div
            className="absolute right-0 top-[-20px] w-px h-[40px] bg-border"
            style={{ height: roundIndex % 2 === 0 ? "40px" : "40px" }}
          />
        </div>
      )}

      <div
        onClick={onClick}
        className={`
          w-48 bg-secondary rounded-lg border border-default overflow-hidden
          cursor-pointer hover:border-accent transition-colors
          ${isEmpty ? "border-dashed border-muted" : ""}
        `}
      >
        {/* Match header */}
        <div className="flex items-center justify-between px-2 py-1 bg-tertiary border-b border-default">
          <span className="text-xs text-secondary">Match {match.id.slice(0, 4)}</span>
          <Chip color={statusConfig.color} size="sm">
            {statusConfig.label}
          </Chip>
        </div>

        {/* Match content */}
        <div className="p-2 space-y-2">
          {/* Pair A */}
          <div
            className={`flex items-center gap-2 text-sm ${match.winner_id === match.pair_a?.id ? "text-success font-medium" : ""}`}
          >
            {hasPairA ? (
              <>
                <span className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center text-xs">
                  A
                </span>
                <span className="truncate flex-1">
                  {match.pair_a?.player_1.name} & {match.pair_a?.player_2.name}
                </span>
              </>
            ) : (
              <div className="flex items-center gap-2 text-muted">
                <span className="w-6 h-6 rounded-full bg-tertiary flex items-center justify-center text-xs">
                  ?
                </span>
                <span className="italic text-xs">Waiting...</span>
                {onSeed && (
                  <Button
                    variant="text"
                    color="primary"
                    size="small"
                    className="ml-auto"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSeed();
                    }}
                  >
                    Seed
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="border-t border-default" />

          {/* Pair B */}
          <div
            className={`flex items-center gap-2 text-sm ${match.winner_id === match.pair_b?.id ? "text-success font-medium" : ""}`}
          >
            {hasPairB ? (
              <>
                <span className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center text-xs">
                  B
                </span>
                <span className="truncate flex-1">
                  {match.pair_b?.player_1.name} & {match.pair_b?.player_2.name}
                </span>
              </>
            ) : (
              <div className="flex items-center gap-2 text-muted">
                <span className="w-6 h-6 rounded-full bg-tertiary flex items-center justify-center text-xs">
                  ?
                </span>
                <span className="italic text-xs">Waiting...</span>
              </div>
            )}
          </div>
        </div>

        {/* Scheduled info */}
        {match.scheduled_at && (
          <div className="px-2 py-1 bg-tertiary text-xs text-secondary flex items-center gap-1">
            <Icon icon="lucide:clock" className="w-3 h-3" />
            {new Date(match.scheduled_at).toLocaleString()}
          </div>
        )}
      </div>
    </div>
  );
};
