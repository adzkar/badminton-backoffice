/**
 * Orders each round's matches into bracket order for `BracketTree`.
 *
 * `GET /tournaments/{id}/matches` is sorted by schedule, not bracket position, but
 * `BracketTree` places `round.matches[i]` at row `i` and assumes matches `2k` and `2k+1`
 * feed match `k` of the next round. Use this before passing rounds to the tree.
 *
 * Starts at the final and walks back one round at a time, placing each match's `pair_a`
 * source before its `pair_b` source (via `next_match_id` / `next_match_slot`). Matches the
 * links do not reach are appended in API order. The third-place round is left as is.
 *
 * Pitfall: the final is the highest-sequence round that other matches link into; the
 * third-place match has no incoming links, so it is never mistaken for the final.
 */
export interface OrderableMatch {
  id: string;
  next_match_id: string | null;
  next_match_slot: string | null;
}

export interface OrderableRound<M extends OrderableMatch> {
  id: string;
  sequence: number;
  matches: M[];
}

export function orderBracketMatches<M extends OrderableMatch, R extends OrderableRound<M>>(
  rounds: R[],
): R[] {
  const linkTargets = new Set<string>();
  for (const round of rounds) {
    for (const match of round.matches) {
      if (match.next_match_id) linkTargets.add(match.next_match_id);
    }
  }

  const bySequence = [...rounds].sort((a, b) => b.sequence - a.sequence);
  const finalRound =
    bySequence.find((r) => r.matches.some((m) => linkTargets.has(m.id))) ?? bySequence[0];
  if (!finalRound) return rounds;

  const ordered = new Map<string, M[]>();
  ordered.set(finalRound.id, finalRound.matches);

  const lower = bySequence.filter((r) => r.sequence < finalRound.sequence);
  let currentOrder = finalRound.matches;
  for (const round of lower) {
    const placed: M[] = [];
    const used = new Set<string>();
    for (const parent of currentOrder) {
      for (const slot of ["pair_a", "pair_b"]) {
        const source = round.matches.find(
          (m) => m.next_match_id === parent.id && m.next_match_slot === slot && !used.has(m.id),
        );
        if (source) {
          placed.push(source);
          used.add(source.id);
        }
      }
    }
    for (const m of round.matches) if (!used.has(m.id)) placed.push(m);
    ordered.set(round.id, placed);
    currentOrder = placed;
  }

  return rounds.map((r) => (ordered.has(r.id) ? { ...r, matches: ordered.get(r.id)! } : r));
}
