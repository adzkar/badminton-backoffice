import { Fragment, useId, useState, type MouseEvent } from "react";
import { Icon } from "@iconify/react";
import { useMutationState } from "@tanstack/react-query";
import { Button } from "@/components/button/Button";
import { Popover } from "@/components/popover/Popover";
import { queryKeys } from "@/services/matches";
import type { MatchStatus } from "@/types/matches";
import type { MatchCardActions } from "./useMatchActions";
import { useMessages } from "@/i18n/locale";
import { matches } from "@/i18n/messages/matches";
import { matchActions } from "@/i18n/messages/matchActions";

/** The match fields that decide which actions are valid (fits list items and bracket nodes). */
export interface MatchActionTarget {
  id: string;
  status?: MatchStatus;
  pair_a?: unknown;
  pair_b?: unknown;
  scheduled_at?: string | null;
  court?: unknown;
}

interface MatchActionsProps extends Partial<MatchCardActions> {
  match: MatchActionTarget;
  onEditMatch?: (matchId: string) => void;
  onViewDetail?: (matchId: string) => void;
}

interface ActionItem {
  key: string;
  label: string;
  run: () => void;
  danger?: boolean;
}

type ActionGroup = { key: string; label?: string; items: ActionItem[] };

/**
 * One labelled primary action plus a labelled "Actions" menu for a match. Used by
 * `ScheduleMatchCard`, `MatchesList` and `BracketTree` so every match view offers the
 * same actions; spread `cardActions` from `useMatchActions` into it.
 *
 * Primary action by status: `created` → Assign pairs; `pending` with both pairs → Start;
 * `pending` missing a pair → Assign pairs; `ongoing` → Enter score; `completed` → Correct score;
 * `walkover` → none. The menu groups the remaining valid actions (Result / Schedule /
 * Slots / View detail); danger actions live only in the menu. Reset is labelled "Undo
 * start" on `ongoing` matches and "Reset match" on completed/walkover ones (D-08 Option A);
 * `useMatchActions` asks for confirmation before reset, clear schedule and unseed.
 *
 * Start shows a spinner on its own card while the request and the list refetch are pending.
 *
 * Pitfalls:
 * - Actions whose handler is not passed are hidden, so omit a handler to hide an action.
 * - Walkover needs both pairs seeded (`WalkoverModal` cannot pick a winner otherwise).
 * - Clicks do not propagate, so it is safe inside a clickable card.
 * - The menu id carries a per-instance suffix because `Table` card layouts can mount the
 *   same row's actions in both the hidden table and the visible card tree.
 *
 * @example
 * <MatchActions match={match} {...cardActions} onViewDetail={openDetail} />
 */
export const MatchActions = (props: MatchActionsProps) => {
  const {
    match,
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
    onViewDetail,
  } = props;
  const t = useMessages(matches).assignPairs;
  const m = useMessages(matchActions).menu;
  const instanceId = useId();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const startingIds = useMutationState({
    filters: { mutationKey: queryKeys.startingMatches, status: "pending" },
    select: (mutation) => mutation.state.variables,
  });
  const isStarting = startingIds.includes(match.id);

  const status = match.status ?? "pending";
  const hasPairA = !!match.pair_a;
  const hasPairB = !!match.pair_b;
  const isSeeded = hasPairA && hasPairB;
  const isOpenForResult = status === "pending" || status === "ongoing";
  const canSeed = status === "created" || (status === "pending" && !isSeeded);

  const action = (
    key: string,
    label: string,
    handler: ((id: string) => void) | undefined,
    when: boolean,
    danger = false,
  ): ActionItem | null =>
    handler && when ? { key, label, run: () => handler(match.id), danger } : null;

  const seed = action("seed", t.action, onSeedMatch, canSeed);
  const start = action("start", m.start, onStartMatch, status === "pending" && isSeeded);
  const enterScore = action("complete", m.enterScore, onCompleteMatch, status === "ongoing");
  const correct = action("correct", m.correctScore, onCorrectScore, status === "completed");
  const primary = start ?? enterScore ?? correct ?? seed;

  const groups: ActionGroup[] = [
    {
      key: "result",
      label: m.result,
      items: [
        action("walkover", m.walkover, onWalkoverMatch, isOpenForResult && isSeeded),
        action("undo-start", m.undoStart, onResetMatch, status === "ongoing", true),
        action(
          "reset",
          m.reset,
          onResetMatch,
          status === "completed" || status === "walkover",
          true,
        ),
      ].filter((item): item is ActionItem => !!item),
    },
    {
      key: "schedule",
      label: m.schedule,
      items: [
        action("edit", m.edit, onEditMatch, status === "pending"),
        action(
          "clear-schedule",
          m.clearSchedule,
          onClearScheduleMatch,
          !!(match.scheduled_at || match.court),
          true,
        ),
      ].filter((item): item is ActionItem => !!item),
    },
    {
      key: "slots",
      label: m.slots,
      items: [
        primary === seed ? null : seed,
        action("unseed-a", t.remove("A"), onUnseedMatchA, hasPairA, true),
        action("unseed-b", t.remove("B"), onUnseedMatchB, hasPairB, true),
      ].filter((item): item is ActionItem => !!item),
    },
    {
      key: "detail",
      items: [action("detail", m.viewDetail, onViewDetail, true)].filter(
        (item): item is ActionItem => !!item,
      ),
    },
  ].filter((group) => group.items.length > 0);

  const stop = (event: MouseEvent) => event.stopPropagation();

  const runFromMenu = (item: ActionItem) => {
    setIsMenuOpen(false);
    item.run();
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-1" onClick={stop}>
      {primary && (
        <Button
          variant="filled"
          color="primary"
          size="small"
          onClick={primary.run}
          isLoading={primary === start && isStarting}
        >
          {/* Transparent, not removed: keeps the width and name while the spinner covers it. */}
          <span className={primary === start && isStarting ? "opacity-0" : undefined}>
            {primary.label}
          </span>
        </Button>
      )}
      {groups.length > 0 && (
        <Popover
          id={`match-actions-${match.id}-${instanceId}`}
          position="bottom-left"
          isOpen={isMenuOpen}
          onOpenChange={setIsMenuOpen}
          ariaLabel={m.label}
          trigger={
            <Button
              variant="text"
              color="other"
              size="small"
              icon={<Icon icon="ri:more-fill" className="w-4 h-4" />}
              aria-label={m.label}
            >
              {m.trigger}
            </Button>
          }
        >
          <div className="flex flex-col p-1 min-w-40" onClick={stop}>
            {groups.map((group, index) => (
              <Fragment key={group.key}>
                {index > 0 && <div className="my-1 border-t border-[var(--color-border)]" />}
                {group.label && (
                  <span className="px-3 pt-1 text-xs text-[var(--color-text-tertiary)]">
                    {group.label}
                  </span>
                )}
                {group.items.map((item) => (
                  <Button
                    key={item.key}
                    variant="text"
                    color={item.danger ? "danger" : "primary"}
                    size="small"
                    className="justify-start"
                    onClick={() => runFromMenu(item)}
                  >
                    {item.label}
                  </Button>
                ))}
              </Fragment>
            ))}
          </div>
        </Popover>
      )}
    </div>
  );
};
