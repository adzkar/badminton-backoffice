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

The **backoffice** also needs this env var to generate the correct QR URL:

```env
# In the backoffice .env
VITE_PUBLIC_APP_BASE_URL=https://your-public-app-domain.com
```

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
- Pagination: **load-more button** (not infinite scroll, not page numbers) — fetch `page_size=20`, show "Load more" if `total > items.length`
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

- Navigated to by tapping a match card on any schedule view (`/schedule/court`, `/schedule/group`, `/schedule/bracket`)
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

## Error & Loading States

### Loading

- Use **skeleton loaders** (not spinners) for page-level data — match cards, pair cards, standings rows
- Use a centered **spinner** only for the `/register/$playerId` mutation (the register button itself shows a loading state)
- Phase tabs show skeleton placeholder bars while phases are loading

### Errors

- API fetch failure → show an inline error card with a "Try again" retry button — never a blank screen
- `/register/$playerId` not found (404) → show a clear "Player not found" message — this page is hit directly from a QR scan with no prior navigation context
- `/register/$playerId` already registered (re-scan) → do not show an error — show the success/confirmed state with the registration timestamp
- Network offline → show a persistent banner: "You're offline — data may be outdated"

---

## Empty States

Empty states are distinct from errors — they mean the API succeeded but returned no data. Every list or data-driven view must handle this explicitly. Never show a blank area.

| Page / View         | Condition                            | Message                                                          |
| ------------------- | ------------------------------------ | ---------------------------------------------------------------- |
| `/pairs`            | No pairs registered yet              | "No player pairs registered yet."                                |
| `/pairs`            | Search/filter returns nothing        | "No pairs match your search." — with a "Clear filter" action     |
| `/schedule/court`   | No matches for selected phase        | "No matches scheduled for this phase yet."                       |
| `/schedule/group`   | No groups for selected phase         | "No groups have been set up for this phase yet."                 |
| `/schedule/bracket` | No rounds/matches for selected phase | "The bracket hasn't been generated yet."                         |
| `/standings`        | No standings data for a group        | "Standings will appear once matches are completed."              |
| `/matches/$matchId` | Match has no pairs assigned          | Show TBD placeholders in place of pair names — never leave empty |

### General Rules

- Empty state messages should be **informative, not generic** — explain _why_ it's empty when possible (e.g. "bracket not generated" vs. just "no data")
- Never use the word "Error" for an empty state — it's not an error
- Empty state UI: centered icon (`i-ri-inbox-line`) + short message + optional action button
- Do **not** show a load-more button or pagination when the list is empty

---

## Responsive Design

This app is **mobile-first**. The majority of users will be players on their phones. Design for mobile as the primary target, then adapt for larger screens.

### Breakpoints

| Name    | Width    | Description                     |
| ------- | -------- | ------------------------------- |
| mobile  | < 640px  | Default — primary target        |
| tablet  | ≥ 640px  | Two-column layouts where useful |
| desktop | ≥ 1024px | Full expanded layouts           |

Use Tailwind responsive prefixes: `sm:` (640px), `lg:` (1024px).

### General Rules

- Minimum tap target size: **44×44px** for all buttons, links, and tab items
- Page horizontal padding: `px-4` mobile, `px-6` tablet, `px-8` desktop
- `<meta name="viewport" content="width=device-width, initial-scale=1">` must be present in `index.html`
- No horizontal overflow on any page — test at 375px viewport width

### Per-Page Responsive Behavior

#### `/` — Home

- Single column on mobile; quick nav cards stack vertically
- `sm:grid-cols-3` for the nav cards on tablet+

#### `/pairs`

- Single column card list on mobile
- `sm:grid-cols-2` on tablet+
- Search input and community filter stack vertically on mobile, inline on `sm:`

#### `/schedule/court`

- **Mobile**: court grid is unusable at small widths — render as a **time-sorted flat list** of match cards grouped by time slot; each card shows the court name as a label
- **Desktop** (`lg:`): full grid — columns = courts, rows = time slots
- Use a toggle button (list / grid icon) on tablet to let users switch manually if desired

#### `/schedule/group`

- **Mobile**: groups stack vertically, each as a titled section
- **Desktop**: groups side-by-side in a multi-column layout

#### `/schedule/bracket`

- Bracket is inherently wide — wrap the entire bracket in a horizontally scrollable container: `overflow-x-auto`
- Set a `min-width` on the bracket tree so it never collapses (each match card minimum `160px` wide)
- Do not attempt to reflow the bracket into a vertical layout — horizontal scroll is the correct pattern
- Show a hint on mobile: "Scroll sideways to see the full bracket"

#### `/standings`

- Full table on desktop
- **Mobile**: condense table — hide `PF`, `PA`, `PD` columns by default; show only `Pos`, `Pair`, `MP`, `W`, `L`
- Add an expandable row or a "Show all stats" toggle if needed

#### `/matches/$matchId`

- Single column, centered card — works naturally on all screen sizes
- Score display: large numerals, centered

#### `/register/$playerId`

- **Designed exclusively for mobile** — this page is only ever opened by scanning a QR code on a phone
- Full-screen centered card with large tap target for the register button (minimum height `56px`)
- No navigation header on this page
- Font sizes should be larger than standard to aid readability at arm's length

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

QR codes are **generated in the backoffice**, not in this public app.

### Package

Use **`qrcode.react`** in the backoffice:

```bash
npm install qrcode.react
```

Use the `QRCodeSVG` named export (SVG-based, no canvas, no file import):

```tsx
import { QRCodeSVG } from "qrcode.react";

<QRCodeSVG
  value={`${import.meta.env.VITE_PUBLIC_APP_BASE_URL}/register/${playerId}`}
  size={200}
/>;
```

### Where It Lives in the Backoffice

- Location: `src/features/player-pairs/` — as a modal or inline expandable on the player pairs list
- Trigger: a QR icon button on each pair's row → opens a modal showing both players' QR codes side by side (one per player, since registration is per-player not per-pair)
- The modal should include a **Print / Download** button (`window.print()` or canvas-to-PNG via `qrcode.react`'s ref API)
- Component name: `PlayerQRModal.tsx` inside `src/features/player-pairs/`

### URL Encoded in the QR

```
{VITE_PUBLIC_APP_BASE_URL}/register/{playerId}
```

- `VITE_PUBLIC_APP_BASE_URL` comes from the backoffice `.env`
- `playerId` is the individual player UUID (not the pair UUID) — since `POST /player-registrations/{player_id}/register` takes a `player_id`
- Each pair generates **two QR codes** — one per player

### Public App

The public app has no QR generation logic — it only handles the `/register/$playerId` route that the QR points to.
