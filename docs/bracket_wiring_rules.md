# Bracket Wiring Rules

This document explains how tournament brackets are wired together in the badminton tournament API. This information is essential for frontend developers implementing bracket visualization and for AI agents working with tournament data.

## Overview

When a bracket is generated via `POST /tournaments/{tournament_id}/brackets/generate`, the system creates a complete tournament structure where each match knows which match it advances to. This wiring is stored in the `next_match_id` and `next_match_slot` fields of each match.

## Data Structure

### Match Fields for Wiring

Each match returned from `GET /tournaments/{tournament_id}/matches` contains:

```json
{
  "id": "uuid",
  "next_match_id": "uuid|null", // ID of the match the winner advances to
  "next_match_slot": "pair_a|pair_b|null", // Which slot the winner occupies
  "round_id": {
    "name": "string", // Round name (e.g., "Final", "Semifinal")
    "sequence": 1 // Round sequence number
  }
}
```

### Round Sequencing

`sequence` is the round order shown to admins as "Round order" / "Urutan babak". Smaller numbers are earlier rounds:

- Lower sequence = earlier round (e.g., Quarterfinal = 1, Semifinal = 2, Final = 3); the highest sequence is the Final
- Winners advance from a lower sequence round to the next higher one
- Each live round in a phase needs a different sequence (unique index `uq_round_live_phase_sequence`), and it must be at least 1
- The links are stored on the matches (`next_match_id`, `next_match_slot`) when the bracket is generated. Editing a round's sequence later only changes the display order; it does not rewire matches.

Verified against the API's `generate_bracket` (`src/infrastructure/database/sea_match_repository.rs`), which sorts rounds by sequence descending so the highest sequence is index 0 (the Final) and each later index advances to the one before it.

## Wiring Algorithm

### Core Logic

1. **Round Ordering**: The generator sorts rounds by `sequence` descending (Final, the highest sequence, first; then Semifinal, Quarterfinal, etc.)

2. **Match Pairing**: For each round, matches advance to the next round using this formula:
   - `target_match_idx = current_match_idx / 2`
   - `target_slot = current_match_idx % 2 == 0 ? "pair_a" : "pair_b"`

3. **Final Matches**: Matches in the final round have `next_match_id = null` and `next_match_slot = null`

### Step-by-Step Example

For an 8-player bracket (Quarterfinal → Semifinal → Final):

```
Round 1 (Quarterfinal): 4 matches (indices 0,1,2,3)
Round 2 (Semifinal):   2 matches (indices 0,1)
Round 3 (Final):       1 match  (index 0)
```

Wiring calculations:

- QF Match 0 → SF Match 0, slot "pair_a" (0/2=0, 0%2=0)
- QF Match 1 → SF Match 0, slot "pair_b" (1/2=0, 1%2=1)
- QF Match 2 → SF Match 1, slot "pair_a" (2/2=1, 2%2=0)
- QF Match 3 → SF Match 1, slot "pair_b" (3/2=1, 3%2=1)
- SF Match 0 → Final Match 0, slot "pair_a" (0/2=0, 0%2=0)
- SF Match 1 → Final Match 0, slot "pair_b" (1/2=0, 1%2=1)
- Final Match 0 → null (no next match)

## Frontend Implementation Guide

### Building the Bracket Tree

1. **Fetch matches**: `GET /tournaments/{tournament_id}/matches`
2. **Group by round**: Sort matches by `round.sequence` ascending (earliest round first; `BracketTree` does this)
3. **Build connections**: Use `next_match_id` to create parent-child relationships
4. **Layout visualization**: Position rounds horizontally with matches flowing left to right

### Pseudocode for Bracket Construction

```javascript
function buildBracket(matches) {
  // Group matches by round
  const rounds = {};
  matches.forEach((match) => {
    const roundSeq = match.round_id.sequence;
    if (!rounds[roundSeq]) rounds[roundSeq] = [];
    rounds[roundSeq].push(match);
  });

  // Sort rounds by sequence ascending (earliest round first, Final last)
  const sortedRounds = Object.keys(rounds)
    .map((seq) => parseInt(seq))
    .sort((a, b) => a - b);

  // Build bracket structure
  const bracket = sortedRounds.map((sequence, roundIndex) => {
    const roundMatches = rounds[sequence];
    return {
      name: roundMatches[0].round_id.name,
      sequence: sequence,
      matches: roundMatches.map((match) => ({
        id: match.id,
        nextMatchId: match.next_match_id,
        nextSlot: match.next_match_slot,
        // ... other match data
      })),
    };
  });

  return bracket;
}
```

### Visual Layout Tips

- **Round spacing**: Each round should be positioned horizontally with consistent spacing
- **Match alignment**: Matches should align vertically with their target matches
- **Connection lines**: Draw lines from each match to its `next_match_id` using the slot position
- **Final positioning**: The final match should be centered horizontally

## Special Cases

### Third Place Match

When `include_third_place_match: true` in bracket generation:

- A separate "3rd Place" round is created with `sequence = max_sequence + 1`
- Losers of semifinal matches advance to the third place match
- The third place match has `next_match_id = null`

### Second Place Slots

`second_place_slots` creates no matches. Generate Bracket stores it on the knockout phase, and the second-place ranking (`src/services/second_place_ranking_service.rs`) uses it as the number of group runners-up that go directly to knockout:

- Runners-up across all groups are ranked by wins, then point difference, then points for
- Ranks up to `second_place_slots` get `direct_knockout`; `0` sends none directly
- The rest get `playoff` if the tournament has a playoff phase, otherwise `eliminated`

## API Endpoints

### Generate Bracket

```
POST /tournaments/{tournament_id}/brackets/generate
```

Creates a complete bracket with all wiring pre-configured.

### Get Match List

```
GET /tournaments/{tournament_id}/matches
```

Returns all matches with wiring information (`next_match_id`, `next_match_slot`).

### Get Single Match

```
GET /tournaments/{tournament_id}/matches/{id}
```

Returns individual match with wiring information.

## Error Handling

- **Invalid wiring**: If `next_match_id` references a non-existent match, the API returns validation errors
- **Circular references**: The system prevents circular wiring during bracket generation
- **Missing slots**: If `next_match_slot` is invalid, match creation fails

## Testing Data

For testing bracket visualization, use these sample match IDs and wiring:

```json
{
  "matches": [
    {
      "id": "qf-1",
      "next_match_id": "sf-1",
      "next_match_slot": "pair_a",
      "round_id": { "name": "Quarterfinal", "sequence": 1 }
    },
    {
      "id": "qf-2",
      "next_match_id": "sf-1",
      "next_match_slot": "pair_b",
      "round_id": { "name": "Quarterfinal", "sequence": 1 }
    },
    {
      "id": "sf-1",
      "next_match_id": "final-1",
      "next_match_slot": "pair_a",
      "round_id": { "name": "Semifinal", "sequence": 2 }
    },
    {
      "id": "final-1",
      "next_match_id": null,
      "next_match_slot": null,
      "round_id": { "name": "Final", "sequence": 3 }
    }
  ]
}
```

## Summary

The bracket wiring system uses a simple mathematical formula to determine match progression:

- Even-indexed matches advance to "pair_a" slots
- Odd-indexed matches advance to "pair_b" slots
- Target match is calculated by integer division by 2
- Final matches have no next match

This creates a predictable, hierarchical bracket structure that can be easily visualized and navigated in frontend applications.
