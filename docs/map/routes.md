<!-- Map of the codebase. Tables were extracted from the code (imports, exports, hooks, endpoints); descriptions were written by hand. Verified at commit 9d281bd. If code and map disagree, the code wins: fix the map in the same PR. -->

# Route map

All authenticated routes live in `src/routes/_authenticated/`. `route.tsx` there is the guard: it redirects to `/login` when the `at` cookie (auth token) is missing and wraps children in `DashboardLayout`. Each route file is thin: it lazy-loads a `*Page` from `src/features/<feature>/` inside `Suspense` + `LoadingAnimation`. Put logic in the feature, not the route file.

> **Roles are enforced in the sidebar, and only for prize routes in the router.** `nav items` in `src/components/layout/DashboardLayout.tsx` filter by role, but apart from the prize layout below no route has a role guard, so a viewer can open any other URL directly. Treat the role column as menu visibility, not access control; the API is the real gate.
>
> **Prize guard.** Prize routes use `beforeLoad: ({ context }) => requireRoles(context.queryClient, [ROLES.SUPERADMIN, ROLES.ADMIN])` (`src/utils/routeGuards.ts`). It awaits the profile via `fetchQuery(profileQueryOptions)` before rendering, reusing a fresh cached profile and refetching a stale one, so admins are not redirected while it loads and viewers see no flash; viewers go to `/`. Put it on a pathless `_prize` layout so every prize page inherits it (the generator drops a layout with no children, so add the layout together with its first page).

| URL | Route file | Page component | Sidebar label | Visible to | Services used (domain folders in `src/services/`) |
| --- | --- | --- | --- | --- | --- |
| `/billing/communities/$communityId` | `billing.communities.$communityId.tsx` | `features/billing/community/CommunityBillingPage` (`CommunityBillingPage`) | Billing | superadmin, admin | `communities`, `billing`, `matches` |
| `/billing/communities/` | `billing.communities.index.tsx` | `features/billing/community/CommunitiesBillingPage` (`CommunitiesBillingPage`) | Billing | superadmin, admin | `communities`, `billing`, `matches` |
| `/billing/` | `billing.index.tsx` | redirect to `/billing/players` | Billing | superadmin, admin | - |
| `/billing/players/$playerId` | `billing.players.$playerId.tsx` | `features/billing/player/PlayerBillingPage` (`PlayerBillingPage`) | Billing | superadmin, admin | `billing`, `matches`, `players` |
| `/billing/players/` | `billing.players.index.tsx` | `features/billing/player/PlayersBillingPage` (`PlayersBillingPage`) | Billing | superadmin, admin | `billing`, `matches`, `players` |
| `/billing` | `billing.tsx` | tab layout (Players | Communities) + `<Outlet />` | Billing | superadmin, admin | - |
| `/communities` | `communities.tsx` | `features/communities` (`CommunitiesPage`) | Communities | all (show deleted and restore: admin, superadmin) | `communities`, `auth` |
| `/courts` | `courts.tsx` | `features/courts/CourtsPage` (`CourtsPage`) | Courts | superadmin, admin | `courts`, `auth` |
| `/group-standings` | `group-standings.tsx` | `features/group-standings` (`GroupStandingsPage`) | Standings | superadmin, admin | `group-standings`, `groups` |
| `/groups` | `groups.tsx` | `features/groups` (`GroupsPage`) | Groups | superadmin, admin | `groups`, `player-pairs`, `auth` |
| `/` | `index.tsx` | `features/dashboard` (`DashboardPage`, imported eagerly, not lazy) | Dashboard | superadmin, admin | `auth`, `courts`, `matches`, `tournaments`, `player-registration`, `players`, `communities`, `player-pairs`, `phases`, `groups` |
| `/matches` | `matches.tsx` | `features/matches/MatchesPage` (`MatchesPage`) | Matches | superadmin, admin | `auth`, `matches`, `courts`, `communities`, `player-pairs`, `rounds`, `phases`, `groups` |
| `/phases` | `phases.tsx` | `features/phases/PhasesPage` (`PhasesPage`) | Phases & Rounds | superadmin, admin | `phases` |
| `/player-pairs` | `player-pairs.tsx` | `features/player-pairs/PlayerPairsPage` (`PlayerPairsPage`) | Player Pairs | all (show deleted and restore: admin, superadmin) | `player-pairs`, `players`, `communities`, `auth` |
| `/players` | `players.tsx` | `features/players/PlayersPage` (`PlayersPage`) | Players | superadmin, admin | `players`, `player-registration`, `communities`, `auth` |
| `/prize-configs` | `_prize.prize-configs.tsx` (under the `_prize.tsx` guard layout) | `features/prize-configs/PrizeConfigsPage` (`PrizeConfigsPage`) | Prize Config (Money group) | superadmin, admin (route-guarded) | `prize` |
| `/prize-ranks` | `_prize.prize-ranks.tsx` (under the `_prize.tsx` guard layout) | `features/prize-ranks/PrizeRanksPage` (`PrizeRanksPage`; `?rank=<id>` opens that rank) | Prize Ranks (Money group) | superadmin, admin (route-guarded) | `prize`, `player-pairs` |
| `(layout)` | `_prize.tsx` | pathless prize guard: `requireRoles` in `beforeLoad` + `<Outlet />` | - | - | - |
| `/rounds/$phaseId` | `rounds.$phaseId.tsx` | `features/rounds/RoundsPage` (`RoundsPage`) | - | - | `rounds`, `phases` |
| `(layout)` | `route.tsx` | auth guard + `DashboardLayout` + `<Outlet />` | - | - | - |
| `/schedule` | `schedule.tsx` | `features/matches/SchedulePage` (`SchedulePage`) | Schedule | superadmin, admin | `matches`, `courts`, `communities`, `player-pairs`, `rounds`, `phases`, `groups` |
| `/second-place-rankings` | `second-place-rankings.tsx` | `features/second-place-rankings/SecondPlaceRankingsPage` (`SecondPlaceRankingsPage`) | 2nd Place Rankings | superadmin, admin | `second-place-rankings` |
| `/tournaments` | `tournaments.tsx` | `features/tournaments/TournamentsPage` (`TournamentsPage`) | Tournaments | superadmin, admin (show deleted and restore: superadmin) | `tournaments`, `auth` |
| `/transactions` | `transactions.tsx` | `features/transactions/TransactionsPage` (`TransactionsPage`) | Transactions | superadmin, admin | `transactions` |
| `/users` | `users.tsx` | `features/users/UsersPage` (`UsersPage`) | Users | superadmin | `users`, `tournaments`, `roles`, `auth` |

## Notes per route

- `/` Dashboard: setup checklist while incomplete, stats, court status, recent matches, quick actions for the active tournament.
- `/login` (`src/routes/login.tsx`): public; `features/login/LoginPage`.
- `/billing`: `billing.tsx` is a tab layout (Players | Communities) rendering an `<Outlet />`; `billing.index.tsx` redirects; detail routes take `$playerId` / `$communityId`.
- `/rounds/$phaseId`: reached from Phases & Rounds; not in the sidebar. It lists rounds of one phase.
- `/matches` and `/schedule`: both render match cards with lifecycle actions (start, complete, walkover, correct score, reset). Matches is organised by phase type (group, knockout, playoff) and also hosts bracket generation and create/update; Schedule is organised by court or group. Their action handlers are duplicated today (see `.plan/02-event-day-match-operations.md`).
- Sidebar groups (order in `navigationItems`): Dashboard (top level, no header); Setup (Tournaments, Courts, Communities, Players, Player Pairs, Phases & Rounds, Groups); Event day (Schedule, Matches, Standings, 2nd Place Rankings); Money (Prize Config, Prize Ranks, Transactions, Billing); Admin (Users).
- Active tournament: stored in cookies (`ActiveTournamentId`, `ActiveTournamentName`, see `src/utils/storage.ts`), chosen in the header or `features/select-tournament/SelectTournamentPage` (shown as a dialog by `DashboardLayout` when none is set). Pages read it with `useActiveTournament()` (`src/hooks/`, reactive) and pass it to service hooks. On a switch `DashboardLayout` clears `?phase=`, redirects param-scoped detail routes (`/rounds/$phaseId`, `/billing/players/$playerId`, `/billing/communities/$communityId`) to their parent list, and remounts the page. When adding another tournament-scoped detail route with path params, add its parent redirect in `DashboardLayout.tsx`.
- Search params: `/matches` and `/schedule` keep the selected phase in `?phase=`. The dashboard shortcut uses `/matches?createMatch=true` to open the create form once a phase is available. A tournament switch clears both parameters.
- After adding a route file, `routeTree.gen.ts` is regenerated by the Vite plugin (`tsr.config.json`); never edit it by hand.

## How to add a page

1. Create `src/features/<name>/<Name>Page.tsx` (and an `index.ts` re-export if sibling features do).
2. Create `src/routes/_authenticated/<name>.tsx` copying `transactions.tsx` (lazy + Suspense).
3. Add the nav item in `DashboardLayout.tsx` in the stage group it belongs to (`Setup`, `EventDay`, `Money`, `Admin`; the dashboard has none) with `roles` if it should be hidden from some roles. Group labels live in `src/i18n/messages/shell.ts`.
4. Add service hooks per `docs/SERVICE_LAYER.md`.
