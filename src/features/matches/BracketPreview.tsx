import { useId, useState } from "react";
import { Icon } from "@iconify/react";
import { Button } from "@/components/button/Button";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";
import { matches } from "@/i18n/messages/matches";
import type { GenerateBracketRound } from "@/types/matches";

const PAGE_SIZE = 8;
const isMatchCount = (count: number) => Number.isInteger(count) && count >= 1 && count <= 32_767;

interface BracketPreviewProps {
  rounds: GenerateBracketRound[];
  qualifyingPairs?: number;
  includeThirdPlaceMatch: boolean;
}

/**
 * Read-only preview of the Generate Bracket setup before the bracket is created.
 *
 * Mirrors the wiring contract in `docs/bracket_wiring_rules.md`: rounds are ordered by ascending
 * `sequence`, winners advance to the adjacent higher-sequence round, match `i` feeds match
 * `floor(i / 2)`, and even/odd match indexes fill positions A/B. Keep this preview in sync with
 * that document whenever the generator contract changes.
 *
 * Invalid sequence or match-count input suppresses render-dependent warnings because the preview
 * cannot trust the round order or match indexes. Once the rounds are renderable, it also warns
 * about disconnected round sizes, a non-single final, and a qualifier-count mismatch.
 *
 * @example
 * <BracketPreview rounds={rounds} qualifyingPairs={8} includeThirdPlaceMatch />
 */
export function BracketPreview({
  rounds,
  qualifyingPairs,
  includeThirdPlaceMatch,
}: BracketPreviewProps) {
  const t = useMessages(matches).bracket.preview;
  const headingId = useId();
  const ordered = [...rounds].sort((a, b) => a.sequence - b.sequence);
  const first = ordered[0];
  const final = ordered.at(-1);
  const duplicateOrder = new Set(ordered.map((round) => round.sequence)).size !== ordered.length;
  const invalidOrder = ordered.some((round) => round.sequence < 1);
  const invalidCount = ordered.some((round) => !isMatchCount(round.match_count));
  const disconnected = ordered.some((round, index) => {
    const next = ordered[index + 1];
    return next && round.match_count !== 2 * next.match_count;
  });
  const orderReady = !duplicateOrder && !invalidOrder;
  const renderRounds = orderReady && !invalidCount;
  const warnings = [
    duplicateOrder && t.duplicateOrder,
    invalidOrder && t.invalidOrder,
    invalidCount && t.invalidCount,
    disconnected && renderRounds && t.disconnected,
    final && renderRounds && final.match_count !== 1 && t.finalMatchCount,
    first &&
      renderRounds &&
      qualifyingPairs !== undefined &&
      2 * first.match_count !== qualifyingPairs &&
      t.qualifierMismatch(2 * first.match_count, qualifyingPairs),
  ].filter((warning) => typeof warning === "string");

  return (
    <section aria-labelledby={headingId} className="space-y-3 border-t border-default pt-4">
      <h4 id={headingId} className="font-medium">
        {t.title}
      </h4>
      <p className="text-sm text-secondary">{t.description}</p>
      <div aria-live="polite">
        {warnings.length > 0 && (
          <div className="flex gap-2 rounded-lg border border-default bg-tertiary p-3 text-sm">
            <Icon icon="ri:alert-line" aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="font-semibold">{t.checkSetup}</p>
              <ul className="list-disc space-y-1 pl-5">
                {warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
      {renderRounds && (
        <ol className="grid items-start gap-3 sm:grid-cols-2">
          {ordered.map((round, index) => (
            <PreviewRound key={round.sequence} round={round} next={ordered[index + 1]} />
          ))}
        </ol>
      )}
      {includeThirdPlaceMatch && (
        <div className="rounded-lg border border-default p-3 text-sm">
          <h5 className="font-semibold">{t.thirdPlace}</h5>
          <p className="text-secondary">{t.thirdPlaceHelp}</p>
        </div>
      )}
    </section>
  );
}

function PreviewRound({
  round,
  next,
}: {
  round: GenerateBracketRound;
  next?: GenerateBracketRound;
}) {
  const t = useMessages(matches).bracket.preview;
  const pagination = useMessages(common).pagination;
  const [page, setPage] = useState(0);
  const lastPage = Math.ceil(round.match_count / PAGE_SIZE) - 1;
  const currentPage = Math.min(page, lastPage);
  const start = currentPage * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, round.match_count);
  const roundLabel = (previewRound: GenerateBracketRound) =>
    t.round(previewRound.sequence, previewRound.name || t.unnamedRound);

  return (
    <li className="min-w-0 rounded-lg border border-default p-3 text-sm wrap-anywhere">
      <h5 className="font-semibold">{roundLabel(round)}</h5>
      <p className="text-secondary">{t.roundDetails(round.match_count, round.points_to_win)}</p>
      <ul className="mt-2 divide-y divide-default">
        {Array.from({ length: end - start }, (_, index) => {
          const matchIndex = start + index;
          const targetIndex = Math.floor(matchIndex / 2);
          const slot = matchIndex % 2 === 0 ? "A" : "B";
          const destination =
            next &&
            (targetIndex < next.match_count
              ? t.advancesTo(roundLabel(next), targetIndex + 1, slot)
              : t.unlinked);

          return (
            <li key={matchIndex} className="py-1.5">
              <span className="font-medium">{t.match(matchIndex + 1)}</span>
              {destination && <p className="text-secondary">{destination}</p>}
            </li>
          );
        })}
      </ul>
      {lastPage > 0 && (
        <div className="mt-2 flex items-center justify-between gap-1">
          <Button
            size="small"
            variant="text"
            aria-label={pagination.previous}
            icon={<Icon icon="ri:arrow-left-s-line" />}
            disabled={currentPage === 0}
            onClick={() => setPage(currentPage - 1)}
          />
          <p className="text-center text-secondary" aria-live="polite">
            {pagination.range(start + 1, end, round.match_count)}
          </p>
          <Button
            size="small"
            variant="text"
            aria-label={pagination.next}
            icon={<Icon icon="ri:arrow-right-s-line" />}
            disabled={currentPage === lastPage}
            onClick={() => setPage(currentPage + 1)}
          />
        </div>
      )}
    </li>
  );
}
