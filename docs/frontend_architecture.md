# Frontend Architecture

> **Status note (2026-12-10):** Routing is file-based (`src/routes/`, generated `src/routeTree.gen.ts`, see `tsr.config.json`), not a manual `src/router.tsx`. For the current route and feature layout see `docs/map/routes.md` and `docs/map/features.md`.

## Tech Stack

| Layer         | Library                                                |
| ------------- | ------------------------------------------------------ |
| Framework     | React 19 + Vite + TypeScript                           |
| Router        | TanStack Router (file-based, `src/routes/`)            |
| Data Fetching | TanStack Query                                         |
| Forms         | TanStack Form                                          |
| Styling       | TailwindCSS v4 + CSS custom properties (design tokens) |
| Icons         | `@iconify/react`                                       |
| Storage       | Cookies via `src/utils/storage.ts`                     |

---

## Auth & Role Flow

### Roles

| Role         | ID  | Post-Login Redirect                   |
| ------------ | --- | ------------------------------------- |
| `superadmin` | 1   | `/tournaments` (global view)          |
| `admin`      | 2   | `/select-tournament` (assigned only)  |
| `viewer`     | 3   | Blocked — redirected back to `/login` |

### Flow Diagram

```
/login
  ├── superadmin → /tournaments         (global list: all tournaments)
  │     └── select tournament → /dashboard  (tournament-scoped)
  ├── admin      → /select-tournament   (only assigned tournaments)
  │     └── select tournament → /dashboard  (tournament-scoped)
  └── viewer     → /login               (no access)
```

---

## Tournament Context

After a tournament is selected, its `id` and `name` are persisted in cookies so all downstream pages are scoped to that tournament.

**New `StorageKey` entries:**

- `ActiveTournamentId` — the selected tournament UUID
- `ActiveTournamentName` — display name shown in the header

**Hook:** `src/hooks/useTournamentContext.ts`

- Reads active tournament from cookies
- Provides `tournamentId`, `tournamentName`, `setActiveTournament(id, name)`, `clearActiveTournament()`

**Switching mid-session:**

- Header shows the active tournament name with a chevron/dropdown trigger
- Clicking opens a modal listing available tournaments (filtered by role)
- Selecting a new tournament updates cookies and navigates to `/dashboard`

---

## Pages

### `/login`

- Public, no auth required
- On submit: calls `POST /auth/login`, stores auth data in cookies
- Redirects based on role after success

### `/tournaments` (superadmin only)

- Global tournament list — all tournaments
- Actions: create, edit, delete, restore, enter (select context)
- Redirects non-superadmin to `/select-tournament`

### `/select-tournament` (admin only)

- Card grid of assigned tournaments (from `tournament_admins` junction)
- Read-only — no create/delete actions
- Superadmin is redirected away from this page

### `/dashboard` (authenticated + tournament context required)

- Tournament-scoped dashboard
- Stats, recent matches, quick actions
- Quick actions are role-aware:
  - Superadmin: includes "Edit Tournament", "Manage Users"
  - Admin: includes "Add Player", "Schedule Match"

---

## Route Guards

### Auth guard (`/_authenticated`)

- `beforeLoad`: checks for `AuthToken` cookie → redirects to `/login` if missing

### Role guard

- Applied per-route or per-layout
- Superadmin-only routes: `/tournaments` (global management)
- Admin-only routes: `/select-tournament`
- Tournament context guard: all `/dashboard/*` routes require `ActiveTournamentId` cookie

---

## Layout

### `DashboardLayout`

- Wraps all authenticated tournament-scoped pages
- Sidebar navigation items are tournament-scoped (e.g. `/tournaments/{id}/players`)
- Navigation items shown to both superadmin and admin once inside a tournament context

### Sidebar Navigation (within tournament context)

| Item                | Path                             | Roles           |
| ------------------- | -------------------------------- | --------------- |
| Dashboard           | `/dashboard`                     | all             |
| Players             | `/tournaments/{id}/players`      | all             |
| Player Pairs        | `/tournaments/{id}/player-pairs` | all             |
| Communities         | `/tournaments/{id}/communities`  | all             |
| Courts              | `/tournaments/{id}/courts`       | all             |
| Matches             | `/tournaments/{id}/matches`      | all             |
| Groups              | `/tournaments/{id}/groups`       | all             |
| Phases              | `/tournaments/{id}/phases`       | all             |
| Transactions        | `/tournaments/{id}/transactions` | all             |
| Tournament Settings | `/tournaments/{id}/settings`     | superadmin only |
| Users               | `/users`                         | superadmin only |

### Header

- Left: hamburger (mobile) + breadcrumbs
- Center/Right: **tournament switcher** — shows active tournament name, click opens switch modal
- Far right: notifications, settings

---

## Key Files

```
src/
├── utils/
│   └── storage.ts               # Cookie storage — add ActiveTournamentId, ActiveTournamentName
├── hooks/
│   ├── useTournamentContext.ts   # NEW — reads/writes active tournament from cookies
│   └── useAuth.ts               # NEW — reads user roles/id from cookies
├── features/
│   ├── login/                   # EXISTS — wire up login redirect logic
│   ├── select-tournament/       # NEW — admin tournament picker page
│   ├── tournaments/             # NEW — superadmin global tournament management
│   └── dashboard/               # EXISTS — make tournament-scoped
├── components/
│   └── layout/
│       ├── DashboardLayout.tsx  # UPDATE — role-aware sidebar nav
│       └── Header.tsx           # UPDATE — add tournament switcher
└── router.tsx                   # UPDATE — add new routes + guards
```

---

## Implementation Order

1. `storage.ts` — add `ActiveTournamentId`, `ActiveTournamentName` keys
2. `useAuth.ts` hook — read roles/user from cookies
3. `useTournamentContext.ts` hook — read/write active tournament
4. Auth guard on `/_authenticated` route
5. `/select-tournament` page (admin)
6. `/tournaments` page (superadmin global)
7. Login redirect logic (role-based post-login navigation)
8. Header tournament switcher
9. `DashboardLayout` — role-aware sidebar, tournament-scoped links
10. Dashboard page — role-aware quick actions
