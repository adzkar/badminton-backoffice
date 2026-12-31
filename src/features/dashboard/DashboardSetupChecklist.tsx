import { Icon } from "@iconify/react";
import { Link } from "@tanstack/react-router";
import classNames from "classnames";
import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useSetupProgress, type SetupStep, type SetupStepId } from "@/hooks/useSetupProgress";
import { storage, StorageKey } from "@/utils/storage";

const STEPS = {
  tournament: { title: "Create tournament", to: "/tournaments", unit: "" },
  courts: { title: "Add courts", to: "/courts", unit: "court" },
  players: { title: "Add players", to: "/players", unit: "player" },
  pairs: { title: "Create player pairs", to: "/player-pairs", unit: "pair" },
  phases: { title: "Set up phases & rounds", to: "/phases", unit: "phase" },
  groups: { title: "Create groups", to: "/groups", unit: "group" },
} as const satisfies Record<SetupStepId, { title: string; to: string; unit: string }>;

function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}

/**
 * Dashboard card listing the six setup steps of the active tournament with their counts
 * and the next one highlighted. Every step links to its page; nothing is locked, unmet
 * prerequisites are only a note. The card hides itself once every step is done. Admin
 * and superadmin only: the caller gates it, because it requests admin-only lists.
 */
export function DashboardSetupChecklist() {
  const tournamentId = useActiveTournament();
  const { steps, communities, next, doneCount } = useSetupProgress(tournamentId);
  const countOf = (id: SetupStepId) => steps.find((step) => step.id === id)?.count;
  const needsCommunity = communities === 0 && countOf("players") === 0;

  const describe = ({ id, count, done, isLoading }: SetupStep) => {
    if (id === "tournament") {
      return tournamentId
        ? (storage.get(StorageKey.ActiveTournamentName) ?? "Tournament selected")
        : "No tournament selected";
    }
    if (isLoading) return "Loading…";
    if (count === undefined)
      return tournamentId ? "Count unavailable" : "Select a tournament first";

    let text = plural(count, STEPS[id].unit);
    if (id === "players" && communities !== undefined) {
      text += ` in ${plural(communities, "community", "communities")}`;
    }
    if (done) return text;
    if (id === "players" && needsCommunity) return `${text} · add a community first`;
    const players = countOf("players");
    if (id === "pairs" && players !== undefined && players < 2) {
      return `${text} · needs at least 2 players`;
    }
    if (id === "groups" && countOf("pairs") === 0) return `${text} · needs player pairs`;
    return text;
  };

  if (doneCount === steps.length) return null;

  return (
    <section className="card mb-8 p-4 sm:p-6" aria-labelledby="setup-checklist-title">
      <h2 id="setup-checklist-title" className="text-xl font-semibold">
        Setup checklist
        {doneCount !== undefined && ` · ${doneCount} of ${steps.length} done`}
      </h2>
      <ol className="mt-4 space-y-2">
        {steps.map((step, index) => {
          const isNext = step.id === next;
          return (
            <li key={step.id}>
              <Link
                to={step.id === "players" && needsCommunity ? "/communities" : STEPS[step.id].to}
                className={classNames(
                  "flex items-center gap-3 rounded-lg border p-3 hover:bg-[var(--color-bg-tertiary)]",
                  isNext
                    ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10"
                    : "border-transparent",
                )}
              >
                <span className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-bg-tertiary)] text-sm">
                  {step.done ? (
                    <Icon icon="ri:check-line" className="w-5 h-5 text-[var(--color-accent)]" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="min-w-0 flex-1 wrap-anywhere">
                  <span className="block font-medium">
                    {STEPS[step.id].title}
                    {step.done && <span className="sr-only"> (done)</span>}
                  </span>
                  <span className="block text-sm text-secondary">{describe(step)}</span>
                </span>
                {isNext && (
                  <span className="shrink-0 text-sm font-medium text-[var(--color-accent)]">
                    Next step →
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
