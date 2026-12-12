<!-- Map of the codebase. Tables were extracted from the code (imports, exports, hooks, endpoints); descriptions were written by hand. Verified at commit 9d281bd. If code and map disagree, the code wins: fix the map in the same PR. -->

# Feature map

`src/features/<feature>/` holds one screen area. File naming convention: `<X>Page.tsx` (route target), `Create<X>.tsx` / `Update<X>.tsx` / `Delete<X>.tsx` / `Detail<X>.tsx` (dialogs opened from the page), `<X>Form.tsx` (shared form fields), `type.ts` (feature-local types), `index.ts` (re-export). Features call service hooks (`@/services/<domain>`) and shared components; they never call `fetch` directly.

| Feature | Purpose | Files | Services used | Shared components used |
| --- | --- | --- | --- | --- |
| `billing` | Outstanding balances and receipts per player and per community (`player/`, `community/` subfolders; list and detail pages). | `community/CommunitiesBillingPage`, `community/CommunityBillingPage`, `player/PlayerBillingPage`, `player/PlayersBillingPage` | `communities`, `billing`, `matches`, `players` | `input`, `table`, `button`, `pagination`, `loadingAnimation` |
| `communities` | CRUD for communities (a community owns players and is billed as a unit, see `billing`). | `CommunitiesPage`, `CommunityForm`, `CreateCommunity`, `DeleteCommunity`, `DetailCommunity`, `UpdateCommunity`, `index`, `type` | `communities` | `button`, `input`, `table`, `pagination`, `form`, `dialog`, `dataList`, `loadingAnimation` |
| `courts` | CRUD for courts used by the schedule. | `CourtForm`, `CourtsPage`, `CreateCourt`, `DeleteCourt`, `DetailCourt`, `UpdateCourt`, `type` | `courts` | `button`, `form`, `input`, `table`, `pagination`, `dialog`, `dataList`, `loadingAnimation` |
| `dashboard` | Landing page: stats grid, live court status, recent matches, quick actions. | `DashboardCourtStatus`, `DashboardPage`, `DashboardQuickActions`, `DashboardRecentMatches`, `DashboardStatsGrid`, `index` | `courts`, `matches`, `tournaments`, `player-registration` | `chip`, `button`, `table` |
| `group-standings` | Read-only standings table per group. | `GroupStandingsPage`, `index` | `group-standings`, `groups` | `loadingAnimation`, `chip` |
| `groups` | CRUD for groups; a group is created with its `pair_ids` (the player pairs in it). | `CreateGroup`, `DeleteGroup`, `DetailGroup`, `GroupForm`, `GroupsPage`, `UpdateGroup`, `columns`, `index`, `type` | `groups` | `dialog`, `button`, `loadingAnimation`, `table`, `form`, `input`, `pagination` |
| `login` | Login form; stores token and profile in cookies via `useAuth`. | `LoginPage` | `auth`, `errorHandler` | `button`, `input`, `form` |
| `matches` | Match management: phase-based match lists, bracket generation and seeding, match lifecycle (start, complete, walkover, correct score, reset, unseed), and the schedule views by court or group. | `BracketTree`, `CompleteMatchModal`, `CorrectScoreModal`, `CreateMatch`, `DetailMatch`, `GenerateBracketModal`, `GroupPhaseView`, `KnockoutBracketView`, `KnockoutListView`, `KnockoutPhaseView`, `MatchFilters`, `MatchForm`, `MatchesList`, `MatchesPage`, `PlayoffPhaseView`, `ScheduleCourtView`, `ScheduleGroupView`, `ScheduleMatchCard`, `SchedulePage`, `SchedulePhaseView`, `SeedMatchModal`, `UpdateMatch`, `UpdateMatchForm`, `WalkoverModal`, `type`, `useMatchActions` | `matches`, `courts`, `communities`, `player-pairs`, `rounds`, `phases`, `groups` | `button`, `chip`, `tooltip`, `dialog`, `input`, `pagination`, `emptyData`, `form`, `table`, `tabs`, `loadingAnimation` |
| `phases` | CRUD for tournament phases (group, knockout, playoff). | `CreatePhase`, `DeletePhase`, `DetailPhase`, `PhaseForm`, `PhasesPage`, `UpdatePhase`, `type` | `phases` | `dialog`, `button`, `dataList`, `chip`, `loadingAnimation`, `form`, `input`, `table`, `pagination` |
| `player-pairs` | CRUD for player pairs (doubles teams). | `CreatePlayerPair`, `DeletePlayerPair`, `DetailPlayerPair`, `PlayerPairForm`, `PlayerPairsPage`, `UpdatePlayerPair`, `type` | `player-pairs`, `communities` | `dialog`, `button`, `dataList`, `loadingAnimation`, `chip`, `form`, `input`, `table`, `pagination` |
| `players` | Player CRUD plus tournament registration (register/unregister) and the player QR modal; card layout on phones. | `CreatePlayer`, `DeletePlayer`, `DetailPlayer`, `PlayerForm`, `PlayerQRModal`, `PlayersPage`, `RegisterPlayer`, `UnregisterPlayer`, `UpdatePlayer`, `type` | `players`, `player-registration` | `dialog`, `button`, `dataList`, `loadingAnimation`, `chip`, `form`, `input`, `table`, `pagination`, `tooltip`, `popover` |
| `prize-configs` | Prize amount and `max_pairs` per rank for the active tournament; show deleted and restore. | `CreatePrizeConfig`, `DeletePrizeConfig`, `PrizeConfigForm`, `PrizeConfigsPage`, `RestorePrizeConfig`, `UpdatePrizeConfig`, `type` | `prize` | `button`, `table`, `dialog`, `form`, `input`, `showDeletedToggle` |
| `rounds` | CRUD for rounds within a phase. | `CreateRound`, `DeleteRound`, `DetailRound`, `RoundForm`, `RoundsPage`, `UpdateRound`, `type` | `rounds`, `phases` | `dialog`, `button`, `dataList`, `loadingAnimation`, `form`, `input`, `table`, `pagination` |
| `second-place-rankings` | Generate and view the ranking of second-placed teams across groups. | `SecondPlaceRankingsPage`, `type` | `second-place-rankings` | `button`, `table`, `chip` |
| `select-tournament` | Dialog content for choosing the active tournament (opened by the layout when none is set). | `SelectTournamentPage` | `tournaments` | `input`, `dialog` |
| `tournaments` | CRUD for tournaments, including status. Superadmin can show deleted tournaments and restore them (deleted rows have no Enter). | `CreateTournament`, `DeleteTournament`, `DetailTournament`, `RestoreTournament`, `TournamentForm`, `TournamentsPage`, `UpdateTournament`, `type` | `tournaments`, `auth` | `dialog`, `button`, `chip`, `dataList`, `loadingAnimation`, `form`, `input`, `table`, `pagination`, `showDeletedToggle` |
| `transactions` | Payment ledger for a tournament: list, inline create/edit (dialog form on phones), delete. | `TransactionDialogForm`, `TransactionInlineForm`, `TransactionsPage`, `type`, `utils` | `transactions` | `button`, `input`, `dialog`, `table`, `pagination` |
| `users` | User management (superadmin): CRUD with role selection; show deleted users and restore them. | `CreateUser`, `DeleteUser`, `DetailUser`, `RestoreUser`, `UpdateUser`, `UsersForm`, `UsersPage`, `type`, `utils` | `users`, `tournaments`, `roles`, `auth` | `dialog`, `button`, `chip`, `dataList`, `loadingAnimation`, `form`, `input`, `table`, `pagination`, `showDeletedToggle` |

## Matches feature in detail

| File | Role |
| --- | --- |
| `MatchesPage` | Phase tabs (from `useGetPhases`), picks a view by `phase_type`, generate-bracket button, create/update/detail dialogs. |
| `GroupPhaseView`, `KnockoutPhaseView`, `PlayoffPhaseView` | Per-phase-type views of matches. |
| `KnockoutBracketView`, `BracketTree`, `KnockoutListView` | Bracket tree and list rendering for knockout rounds. |
| `SchedulePage` -> `SchedulePhaseView` -> `ScheduleCourtView` / `ScheduleGroupView` | Schedule by court or by group. |
| `ScheduleMatchCard` | The match card with all action buttons (shared by schedule views). |
| `CompleteMatchModal`, `CorrectScoreModal`, `WalkoverModal`, `SeedMatchModal`, `GenerateBracketModal` | Dialogs for lifecycle steps. The action modals await `onSubmit` and do not close themselves. |
| `useMatchActions` | Shared lifecycle actions: mutations, action-modal state, match query refetch (on success and error). Returns `cardActions` and `modals`; `onCorrectScoreSuccess` receives the `CorrectedMatch` response. |
| `MatchForm`, `CreateMatch`, `UpdateMatch`, `UpdateMatchForm`, `DetailMatch`, `MatchFilters`, `MatchesList` | CRUD and filtering. |

`GroupPhaseView`, `KnockoutBracketView`, `KnockoutListView`, `ScheduleCourtView` and `ScheduleGroupView` take lifecycle actions from `useMatchActions`. Change match action behavior there, not in the views.
