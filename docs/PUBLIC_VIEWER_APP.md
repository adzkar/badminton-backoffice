# Public Tournament Viewer App

> Specification for a standalone public-facing web app that lets players and spectators view tournament data — no authentication required.

---

## Overview

A separate Vite + React application (not part of the backoffice repo). The `tournamentId` is hardcoded via environment variable, so the app is deployed once per tournament.

---

## Tech Stack

| Layer         | Library                                     |
| ------------- | ------------------------------------------- |
| Framework     | React 19 + Vite + TypeScript                |
| Router        | TanStack Router (file-based)                |
| Data Fetching | TanStack Query v5                           |
| Styling       | TailwindCSS v4                              |
| Icons         | `@iconify/react` (Remix Icon set, `i-ri-*`) |

---

## Environment Configuration

```env
VITE_API_BASE_URL=https://your-api-domain.com/api/v1
VITE_TOURNAMENT_ID=your-tournament-uuid
```

- `VITE_TOURNAMENT_ID` is read once at startup and passed through a context or a shared constant — never fetched dynamically.
- **No auth token** — all fetch calls use plain `Content-Type: application/json` with no `Authorization` header.

---

## Endpoints Required (All Must Be Public)

The following endpoints must be made public on the backend before building:

| Endpoint                                                           | Currently         |
| ------------------------------------------------------------------ | ----------------- |
| `GET /tournaments/{id}`                                            | ✅ already public |
| `GET /tournaments/{id}/player-pairs`                               | ✅ already public |
| `GET /tournaments/{id}/communities`                                | ✅ already public |
| `GET /tournaments/{id}/phases`                                     | ✅ already public |
| `GET /tournaments/{id}/matches`                                    | ✅ already public |
| `GET /tournaments/{id}/matches/{id}`                               | ✅ already public |
| `GET /tournaments/{id}/courts`                                     | ✅ already public |
| `GET /tournaments/{id}/groups`                                     | ✅ already public |
| `GET /phases/{id}/rounds`                                          | ✅ already public |
| `GET /tournaments/{id}/groups/{group_id}/standings`                | ✅ already public |
| `GET /tournaments/{id}/groups/standings`                           | ✅ already public |
| `GET /tournaments/{id}/player-registrations/{player_id}`           | ✅ already public |
| `POST /tournaments/{id}/player-registrations/{player_id}/register` | ✅ already public |

---

## Route Structure

```
/                          → Tournament landing (name, dates, status)
/pairs                     → Player pairs list, filterable by community
/schedule                  → Redirects to /schedule/court
/schedule/court            → Schedule by court × time slot grid
/schedule/group            → Schedule organized by group
/schedule/bracket          → Knockout bracket view
/standings                 → Group standings table
/matches/$matchId          → Match detail (scores, players, status)
/register/$playerId        → Player self-registration (QR scan target)
```

### Route File Conventions

- File-based routing via TanStack Router
- Route files export only the route definition via `createFileRoute`
- Route files contain **no JSX** — import page component from `src/features/`
- `tournamentId` is never a path param — always read from `import.meta.env.VITE_TOURNAMENT_ID`

---

## Project Structure

```
src/
├── features/
│   ├── home/
│   │   └── HomePage.tsx
│   ├── pairs/
│   │   └── PairsPage.tsx
│   ├── schedule/
│   │   ├── components/           ← shared across sub-views
│   │   │   └── index.ts
│   │   ├── court/
│   │   │   └── ScheduleCourtPage.tsx
│   │   ├── group/
│   │   │   └── ScheduleGroupPage.tsx
│   │   └── bracket/
│   │       └── ScheduleBracketPage.tsx
│   ├── standings/
│   │   └── StandingsPage.tsx
│   ├── matches/
│   │   └── MatchDetailPage.tsx
│   └── register/
│       └── RegisterPage.tsx
├── services/
│   ├── utils.ts              ← handleResponse (no auth headers)
│   ├── endpoints.ts          ← all endpoint definitions
│   ├── tournament/
│   │   ├── queryKeys.ts
│   │   ├── useGetTournament.ts
│   │   └── index.ts
│   ├── pairs/
│   │   ├── queryKeys.ts
│   │   ├── useGetPairs.ts
│   │   └── index.ts
│   ├── schedule/
│   │   ├── queryKeys.ts
│   │   ├── useGetPhases.ts
│   │   ├── useGetMatches.ts
│   │   ├── useGetCourts.ts
│   │   ├── useGetGroups.ts
│   │   ├── useGetRounds.ts
│   │   └── index.ts
│   ├── standings/
│   │   ├── queryKeys.ts
│   │   ├── useGetGroupStandings.ts
│   │   ├── useGetAllGroupStandings.ts
│   │   └── index.ts
│   ├── matches/
│   │   ├── queryKeys.ts
│   │   ├── useGetMatch.ts
│   │   └── index.ts
│   └── registration/
│       ├── queryKeys.ts
│       ├── useGetPlayerRegistration.ts
│       ├── useRegisterPlayer.ts
│       └── index.ts
├── types/
│   ├── common.ts
│   ├── tournament.ts
│   ├── pairs.ts
│   ├── schedule.ts
│   ├── standings.ts
│   ├── matches.ts
│   └── registration.ts
├── hooks/
│   └── useTournamentId.ts    ← returns import.meta.env.VITE_TOURNAMENT_ID
├── components/
│   └── layout/
│       ├── PublicLayout.tsx  ← top nav + mobile nav
│       └── index.ts
├── routes/
│   ├── __root.tsx
│   ├── index.tsx             → renders HomePage
│   ├── pairs.tsx             → renders PairsPage
│   ├── schedule.tsx          → redirects to /schedule/court
│   ├── schedule/
│   │   ├── court.tsx         → renders ScheduleCourtPage
│   │   ├── group.tsx         → renders ScheduleGroupPage
│   │   └── bracket.tsx       → renders ScheduleBracketPage
│   ├── standings.tsx         → renders StandingsPage
│   ├── matches/
│   │   └── $matchId.tsx      → renders MatchDetailPage
│   └── register/
│       └── $playerId.tsx     → renders RegisterPage
└── main.tsx
```

---

## Service Layer Rules

Identical to the backoffice service layer with one key difference: **no auth headers**.

### `src/services/utils.ts`

```typescript
export async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(message, response.status);
  }
  return response.json();
}

export function getPublicHeaders(): Record<string, string> {
  return { "Content-Type": "application/json" };
}
```

- **Never** import or use `getAuthHeaders` — this app has no auth.
- All fetch calls use `getPublicHeaders()` only.

### Hook Pattern

```typescript
// src/services/pairs/useGetPairs.ts
import { useQuery } from "@tanstack/react-query";
import { pairEndpoints } from "@/services/endpoints";
import { handleResponse, getPublicHeaders } from "../utils";
import { queryKeys } from "./queryKeys";
import type { ListResponse } from "@/types/common";
import type { PlayerPair } from "@/types/pairs";

async function getPairs(
  tournamentId: string,
  query?: ListPairsQuery,
): Promise<ListResponse<PlayerPair>> {
  const url = pairEndpoints.list(tournamentId, query);
  const response = await fetch(url, { headers: getPublicHeaders() });
  return handleResponse<ListResponse<PlayerPair>>(response);
}

export const useGetPairs = (query?: ListPairsQuery) => {
  const tournamentId = import.meta.env.VITE_TOURNAMENT_ID;
  return useQuery({
    queryKey: queryKeys.getPairs(query),
    queryFn: () => getPairs(tournamentId, query),
    enabled: !!tournamentId,
  });
};
```

### Rules (same as backoffice)

1. One hook per file
2. Query keys centralized in `queryKeys.ts`
3. Named exports only — no default exports
4. Types in `src/types/{domain}.ts`
5. Barrel exports via `index.ts`
6. Mutations (register player) invalidate related queries at the feature layer, not the service layer

---

## `useTournamentId` Hook

```typescript
// src/hooks/useTournamentId.ts
export const useTournamentId = (): string => {
  return import.meta.env.VITE_TOURNAMENT_ID as string;
};
```

All service hooks and page components use this hook instead of reading the env directly.

---

## Pages

### `/` — Home

- Shows tournament name, dates, status badge
- Quick nav cards to `/pairs`, `/schedule`, `/standings`
- API: `GET /tournaments/{id}`

### `/pairs` — Player Pairs

- Searchable, paginated list of all player pairs
- Filter by community (dropdown populated from `GET /communities`)
- Each pair card: player 1 name, player 2 name, community, status badge (`active` / `disqualified`)
- API: `GET /player-pairs`, `GET /communities`

### `/schedule/*` — Schedule

All three sub-routes share a **phase tab bar** at the top (populated from `GET /phases`, ordered by `sequence`).

#### `/schedule/court`

- Grid layout: columns = courts, rows = time slots
- Each cell shows a match card (pair A vs pair B, status, score if completed)
- API: `GET /phases`, `GET /matches?phase_id=&court_id=`, `GET /courts`

#### `/schedule/group`

- Matches organized in columns by group
- API: `GET /phases`, `GET /matches?phase_id=&group_id=`, `GET /groups`

#### `/schedule/bracket`

- Knockout bracket visualization
- Rounds as columns, matches as connected cards
- Winner progression highlighted in accent color
- API: `GET /phases`, `GET /rounds`, `GET /matches?phase_id=&round_id=`

### `/standings` — Group Standings

- Tab per group
- Table: position, pair name, MP, W, L, PF, PA, PD
- API: `GET /groups`, `GET /groups/standings`

### `/matches/$matchId` — Match Detail

- Pair A vs Pair B with full names and communities
- Score, status, court, scheduled time, completed time
- Winner highlighted
- API: `GET /matches/{id}`

### `/register/$playerId` — Player Registration (QR Target)

- This URL is what gets encoded in the QR code: `{APP_BASE_URL}/register/{playerId}`
- Shows: player name, community, tournament name
- If not yet registered: shows "Register Attendance" button
- If already registered: shows confirmation with timestamp — button is disabled
- On button click: calls `POST /player-registrations/{playerId}/register` with `device_info` set to `navigator.userAgent`
- API: `GET /player-registrations/{playerId}`, `POST /player-registrations/{playerId}/register`

---

## Navigation Layout

```
┌─────────────────────────────────────────────┐
│  [Tournament Name]          [mobile menu ≡] │  ← top bar (64px)
│  Home · Pairs · Schedule · Standings        │  ← desktop nav links
└─────────────────────────────────────────────┘
│                                             │
│              Page Content                   │
│                                             │
└─────────────────────────────────────────────┘
```

- No sidebar — top navigation only (this is a public viewer, not a backoffice)
- Mobile: hamburger → slide-down or drawer menu
- Active link: accent underline or accent text color
- The `/register/$playerId` page has **no navigation** — it is a standalone scan-and-register screen

---

## Design System

Follow the same design guideline as the backoffice (`docs/design-guideline.md`):

- **Font**: Plus Jakarta Sans (load via Google Fonts)
- **Colors**: same CSS custom property tokens (`--color-accent`, `--color-bg-primary`, etc.)
- **Spacing**: 4px grid system
- **Radius**: `--radius-md` for cards and inputs, `--radius-lg` for large cards
- **Match status badges**: `pending` → neutral, `in_progress` → pulsing accent, `completed` → success green, `walkover` → warning amber

---

## Component Naming Conventions

Same as backoffice `docs/COMPONENT_STRUCTURE.md`:

- Component folder: PascalCase
- Props interface: `{ComponentName}Props`
- Named exports only — no default exports
- Icons: `<span className="i-ri-*" />` via UnoCSS / `@iconify/react`

---

## Data Coordination Notes

Matches from `GET /matches` return IDs only for pairs, courts, community (`pair_a_id`, `pair_b_id`, `court_id`). However the detail endpoint `GET /matches/{id}` returns full nested objects (`pair_a`, `pair_b`, `court`). Choose accordingly:

- **List views** (schedule, bracket): use list endpoint + pre-fetched lookup maps for pairs and courts
- **Detail view** (`/matches/$matchId`): use the detail endpoint directly

For the bracket view, build the bracket tree client-side using `next_match_id` and `next_match_slot` fields on each match.

---

## QR Code Generation

QR codes are **generated in the backoffice**, not in this public app. The QR encodes the URL:

```
{PUBLIC_APP_BASE_URL}/register/{playerId}
```

The public app only needs to handle the landing at that URL.
