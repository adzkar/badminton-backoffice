# API Implementation Progress

> **Status note (2026-12-10):** Last updated May 2026, before API changes up to December 2026 (prize ranks, payouts, restore, billing credit fields). Do not treat it as current. See `docs/map/services.md` for what the frontend implements.

**Last Updated:** May 12, 2026

## Summary

### Service Layer (Hooks)

| Metric          | Count |
| --------------- | ----- |
| Total Endpoints | 92    |
| Implemented     | 86    |
| Pending         | 6     |
| Coverage        | 93.5% |

> ⏳ Pending: 6 endpoints without hooks — `GET /` (Health Check), and 5 additional endpoints to be identified.

### Feature Layer (UI Components)

| Feature               | Page | Form | Create | Update | Delete | Detail | Route |
| --------------------- | ---- | ---- | ------ | ------ | ------ | ------ | ----- |
| Tournaments           | ✅   | ✅   | ✅     | ✅     | ✅     | ✅     | ✅    |
| Users                 | ✅   | ✅   | ✅     | ✅     | ✅     | ✅     | ✅    |
| Communities           | ✅   | ✅   | ✅     | ✅     | ✅     | ✅     | ✅    |
| Courts                | ✅   | ✅   | ✅     | ✅     | ✅     | ✅     | ✅    |
| Players               | ✅   | ✅   | ✅     | ✅     | ✅     | ✅     | ✅    |
| Player Pairs          | ✅   | ✅   | ✅     | ✅     | ✅     | ✅     | ✅    |
| Phases                | ✅   | ✅   | ✅     | ✅     | ✅     | ✅     | ✅    |
| Rounds                | ✅   | ✅   | ✅     | ✅     | ✅     | ✅     | ✅    |
| Groups                | ✅   | ✅   | ✅     | ✅     | ✅     | ✅     | ✅    |
| Player Registration   | ⏳   | —    | —      | —      | —      | ✅     | ✅    |
| Matches               | ✅   | ✅   | ✅     | ✅     | ⏳     | ✅     | ✅    |
| Group Standings       | ✅   | —    | —      | —      | —      | ✅     | ✅    |
| Second Place Rankings | ✅   | —    | —      | —      | —      | ✅     | ✅    |
| Transactions          | ✅   | ✅   | ✅     | ✅     | ⏳     | ✅     | ✅    |
| Billing               | ⏳   | —    | —      | —      | —      | ✅     | ✅    |
| Roles                 | ⏳   | —    | —      | —      | —      | —      | ✅    |
| Transaction Types     | ⏳   | —    | —      | —      | —      | —      | ✅    |

### Route Layer

| Route                    | File                                                  | Status |
| ------------------------ | ----------------------------------------------------- | ------ |
| `/login`                 | `src/routes/login.tsx`                                | ✅     |
| `/` (index)              | `src/routes/_authenticated/index.tsx`                 | ✅     |
| `/select-tournament`     | `src/routes/_authenticated/select-tournament.tsx`     | ✅     |
| `/tournaments`           | `src/routes/_authenticated/tournaments.tsx`           | ✅     |
| `/users`                 | `src/routes/_authenticated/users.tsx`                 | ✅     |
| `/communities`           | `src/routes/_authenticated/communities.tsx`           | ✅     |
| `/courts`                | `src/routes/_authenticated/courts.tsx`                | ✅     |
| `/players`               | `src/routes/_authenticated/players.tsx`               | ✅     |
| `/player-pairs`          | `src/routes/_authenticated/player-pairs.tsx`          | ✅     |
| `/phases`                | `src/routes/_authenticated/phases.tsx`                | ✅     |
| `/rounds/$phaseId`       | `src/routes/_authenticated/rounds.$phaseId.tsx`       | ✅     |
| `/groups`                | `src/routes/_authenticated/groups.tsx`                | ✅     |
| `/matches`               | `src/routes/_authenticated/matches.tsx`               | ✅     |
| `/transactions`          | `src/routes/_authenticated/transactions.tsx`          | ✅     |
| `/group-standings`       | `src/routes/_authenticated/group-standings.tsx`       | ✅     |
| `/second-place-rankings` | `src/routes/_authenticated/second-place-rankings.tsx` | ✅     |
| `/schedule`              | `src/routes/_authenticated/schedule.tsx`              | ✅     |
| `/billing`               | —                                                     | ⏳     |

---

## By Category

### Authentication

| Endpoint              | Hook            | Status |
| --------------------- | --------------- | ------ |
| `POST /auth/login`    | `useLogin`      | ✅     |
| `POST /auth/register` | `useRegister`   | ✅     |
| `POST /auth/logout`   | `useLogout`     | ✅     |
| `GET /auth/profile`   | `useGetProfile` | ✅     |

### Users

| Endpoint                   | Hook             | Status |
| -------------------------- | ---------------- | ------ |
| `GET /users`               | `useGetUsers`    | ✅     |
| `POST /users`              | `useCreateUser`  | ✅     |
| `GET /users/{id}`          | `useGetUser`     | ✅     |
| `PUT /users/{id}`          | `useUpdateUser`  | ✅     |
| `DELETE /users/{id}`       | `useDeleteUser`  | ✅     |
| `POST /users/{id}/restore` | `useRestoreUser` | ✅     |

### Roles

| Endpoint     | Hook          | Status |
| ------------ | ------------- | ------ |
| `GET /roles` | `useGetRoles` | ✅     |

### Transaction Types

| Endpoint                      | Hook                     | Status |
| ----------------------------- | ------------------------ | ------ |
| `GET /transaction-types`      | `useGetTransactionTypes` | ✅     |
| `GET /transaction-types/{id}` | `useGetTransactionType`  | ✅     |

### Tournaments

| Endpoint                         | Hook                   | Status |
| -------------------------------- | ---------------------- | ------ |
| `GET /tournaments`               | `useGetTournaments`    | ✅     |
| `POST /tournaments`              | `useCreateTournament`  | ✅     |
| `GET /tournaments/{id}`          | `useGetTournament`     | ✅     |
| `PUT /tournaments/{id}`          | `useUpdateTournament`  | ✅     |
| `DELETE /tournaments/{id}`       | `useDeleteTournament`  | ✅     |
| `POST /tournaments/{id}/restore` | `useRestoreTournament` | ✅     |

### Communities

| Endpoint                                                     | Hook                  | Status |
| ------------------------------------------------------------ | --------------------- | ------ |
| `GET /tournaments/{tournament_id}/communities`               | `useGetCommunities`   | ✅     |
| `POST /tournaments/{tournament_id}/communities`              | `useCreateCommunity`  | ✅     |
| `GET /tournaments/{tournament_id}/communities/{id}`          | `useGetCommunity`     | ✅     |
| `PUT /tournaments/{tournament_id}/communities/{id}`          | `useUpdateCommunity`  | ✅     |
| `DELETE /tournaments/{tournament_id}/communities/{id}`       | `useDeleteCommunity`  | ✅     |
| `POST /tournaments/{tournament_id}/communities/{id}/restore` | `useRestoreCommunity` | ✅     |

### Courts

| Endpoint                                                | Hook              | Status |
| ------------------------------------------------------- | ----------------- | ------ |
| `GET /tournaments/{tournament_id}/courts`               | `useGetCourts`    | ✅     |
| `POST /tournaments/{tournament_id}/courts`              | `useCreateCourt`  | ✅     |
| `GET /tournaments/{tournament_id}/courts/{id}`          | `useGetCourt`     | ✅     |
| `PUT /tournaments/{tournament_id}/courts/{id}`          | `useUpdateCourt`  | ✅     |
| `DELETE /tournaments/{tournament_id}/courts/{id}`       | `useDeleteCourt`  | ✅     |
| `POST /tournaments/{tournament_id}/courts/{id}/restore` | `useRestoreCourt` | ✅     |

### Groups

| Endpoint                                                | Hook              | Status |
| ------------------------------------------------------- | ----------------- | ------ |
| `GET /tournaments/{tournament_id}/groups`               | `useGetGroups`    | ✅     |
| `POST /tournaments/{tournament_id}/groups`              | `useCreateGroup`  | ✅     |
| `GET /tournaments/{tournament_id}/groups/{id}`          | `useGetGroup`     | ✅     |
| `PUT /tournaments/{tournament_id}/groups/{id}`          | `useUpdateGroup`  | ✅     |
| `DELETE /tournaments/{tournament_id}/groups/{id}`       | `useDeleteGroup`  | ✅     |
| `POST /tournaments/{tournament_id}/groups/{id}/restore` | `useRestoreGroup` | ✅     |

### Players

| Endpoint                                                 | Hook               | Status |
| -------------------------------------------------------- | ------------------ | ------ |
| `GET /tournaments/{tournament_id}/players`               | `useGetPlayers`    | ✅     |
| `POST /tournaments/{tournament_id}/players`              | `useCreatePlayer`  | ✅     |
| `GET /tournaments/{tournament_id}/players/{id}`          | `useGetPlayer`     | ✅     |
| `PUT /tournaments/{tournament_id}/players/{id}`          | `useUpdatePlayer`  | ✅     |
| `DELETE /tournaments/{tournament_id}/players/{id}`       | `useDeletePlayer`  | ✅     |
| `POST /tournaments/{tournament_id}/players/{id}/restore` | `useRestorePlayer` | ✅     |

### Player Pairs

| Endpoint                                                      | Hook                   | Status |
| ------------------------------------------------------------- | ---------------------- | ------ |
| `GET /tournaments/{tournament_id}/player-pairs`               | `useGetPlayerPairs`    | ✅     |
| `POST /tournaments/{tournament_id}/player-pairs`              | `useCreatePlayerPair`  | ✅     |
| `GET /tournaments/{tournament_id}/player-pairs/{id}`          | `useGetPlayerPair`     | ✅     |
| `PUT /tournaments/{tournament_id}/player-pairs/{id}`          | `useUpdatePlayerPair`  | ✅     |
| `DELETE /tournaments/{tournament_id}/player-pairs/{id}`       | `useDeletePlayerPair`  | ✅     |
| `POST /tournaments/{tournament_id}/player-pairs/{id}/restore` | `useRestorePlayerPair` | ✅     |

### Phases

| Endpoint                                                | Hook              | Status |
| ------------------------------------------------------- | ----------------- | ------ |
| `GET /tournaments/{tournament_id}/phases`               | `useGetPhases`    | ✅     |
| `POST /tournaments/{tournament_id}/phases`              | `useCreatePhase`  | ✅     |
| `GET /tournaments/{tournament_id}/phases/{id}`          | `useGetPhase`     | ✅     |
| `PUT /tournaments/{tournament_id}/phases/{id}`          | `useUpdatePhase`  | ✅     |
| `DELETE /tournaments/{tournament_id}/phases/{id}`       | `useDeletePhase`  | ✅     |
| `POST /tournaments/{tournament_id}/phases/{id}/restore` | `useRestorePhase` | ✅     |

### Rounds

| Endpoint                                      | Hook              | Status |
| --------------------------------------------- | ----------------- | ------ |
| `GET /phases/{phase_id}/rounds`               | `useGetRounds`    | ✅     |
| `POST /phases/{phase_id}/rounds`              | `useCreateRound`  | ✅     |
| `GET /phases/{phase_id}/rounds/{id}`          | `useGetRound`     | ✅     |
| `PUT /phases/{phase_id}/rounds/{id}`          | `useUpdateRound`  | ✅     |
| `DELETE /phases/{phase_id}/rounds/{id}`       | `useDeleteRound`  | ✅     |
| `POST /phases/{phase_id}/rounds/{id}/restore` | `useRestoreRound` | ✅     |

### Player Registration

| Endpoint                                                                        | Hook                        | Status |
| ------------------------------------------------------------------------------- | --------------------------- | ------ |
| `GET /tournaments/{tournament_id}/player-registrations/{player_id}`             | `useGetTournamentPlayer`    | ✅     |
| `POST /tournaments/{tournament_id}/player-registrations/{player_id}/register`   | `useRegisterPlayer`         | ✅     |
| `GET /tournaments/{tournament_id}/player-registrations`                         | `useGetTournamentPlayers`   | ✅     |
| `DELETE /tournaments/{tournament_id}/player-registrations/{player_id}/register` | `useUnregisterPlayer`       | ✅     |
| `GET /tournaments/{tournament_id}/player-registrations/summary`                 | `useGetRegistrationSummary` | ✅     |

### Matches

| Endpoint                                                       | Hook                 | Status |
| -------------------------------------------------------------- | -------------------- | ------ |
| `GET /tournaments/{tournament_id}/matches`                     | `useGetMatches`      | ✅     |
| `POST /tournaments/{tournament_id}/matches`                    | `useCreateMatch`     | ✅     |
| `GET /tournaments/{tournament_id}/matches/{id}`                | `useGetMatch`        | ✅     |
| `PATCH /tournaments/{tournament_id}/matches/{id}`              | `useUpdateMatch`     | ✅     |
| `POST /tournaments/{tournament_id}/matches/{id}/seed`          | `useSeedMatch`       | ✅     |
| `POST /tournaments/{tournament_id}/matches/{id}/start`         | `useStartMatch`      | ✅     |
| `POST /tournaments/{tournament_id}/matches/{id}/complete`      | `useCompleteMatch`   | ✅     |
| `POST /tournaments/{tournament_id}/matches/{id}/walkover`      | `useWalkoverMatch`   | ✅     |
| `POST /tournaments/{tournament_id}/matches/{id}/correct-score` | `useCorrectScore`    | ✅     |
| `POST /tournaments/{tournament_id}/brackets/generate`          | `useGenerateBracket` | ✅     |

### Group Standings

| Endpoint                                                       | Hook                      | Status |
| -------------------------------------------------------------- | ------------------------- | ------ |
| `GET /tournaments/{tournament_id}/groups/{group_id}/standings` | `useGetGroupStandings`    | ✅     |
| `GET /tournaments/{tournament_id}/groups/standings`            | `useGetAllGroupStandings` | ✅     |

### Second Place Rankings

| Endpoint                                                           | Hook                             | Status |
| ------------------------------------------------------------------ | -------------------------------- | ------ |
| `GET /tournaments/{tournament_id}/second-place-rankings`           | `useGetSecondPlaceRankings`      | ✅     |
| `POST /tournaments/{tournament_id}/second-place-rankings/generate` | `useGenerateSecondPlaceRankings` | ✅     |

### Transactions

| Endpoint                                                | Hook                   | Status |
| ------------------------------------------------------- | ---------------------- | ------ |
| `GET /tournaments/{tournament_id}/transactions`         | `useGetTransactions`   | ✅     |
| `GET /tournaments/{tournament_id}/transactions/{id}`    | `useGetTransaction`    | ✅     |
| `POST /tournaments/{tournament_id}/transactions`        | `useCreateTransaction` | ✅     |
| `PUT /tournaments/{tournament_id}/transactions/{id}`    | `useUpdateTransaction` | ✅     |
| `DELETE /tournaments/{tournament_id}/transactions/{id}` | `useDeleteTransaction` | ✅     |

### Billing

| Endpoint                                                                          | Hook                         | Status |
| --------------------------------------------------------------------------------- | ---------------------------- | ------ |
| `GET /tournaments/{tournament_id}/billing/players/{player_id}/outstanding`        | `useGetPlayerOutstanding`    | ✅     |
| `GET /tournaments/{tournament_id}/billing/players/{player_id}/receipts`           | `useGetPlayerReceipts`       | ✅     |
| `GET /tournaments/{tournament_id}/billing/players/{player_id}/summary`            | `useGetPlayerSummary`        | ✅     |
| `GET /tournaments/{tournament_id}/billing/communities/{community_id}/outstanding` | `useGetCommunityOutstanding` | ✅     |
| `GET /tournaments/{tournament_id}/billing/communities/{community_id}/receipts`    | `useGetCommunityReceipts`    | ✅     |
| `GET /tournaments/{tournament_id}/billing/communities/{community_id}/summary`     | `useGetCommunitySummary`     | ✅     |

### Health Check

| Endpoint | Hook | Status |
| -------- | ---- | ------ |
| `GET /`  | —    | ⏳     |

---

## Type Coverage

| Service               | Type File                  | Status |
| --------------------- | -------------------------- | ------ |
| auth                  | `auth.ts`                  | ✅     |
| users                 | `users.ts`                 | ✅     |
| roles                 | `roles.ts`                 | ✅     |
| transaction-types     | `transaction-types.ts`     | ✅     |
| tournaments           | `tournaments.ts`           | ✅     |
| communities           | `communities.ts`           | ✅     |
| courts                | `courts.ts`                | ✅     |
| groups                | `groups.ts`                | ✅     |
| players               | `players.ts`               | ✅     |
| player-pairs          | `player-pairs.ts`          | ✅     |
| phases                | `phases.ts`                | ✅     |
| rounds                | `rounds.ts`                | ✅     |
| player-registration   | `player-registration.ts`   | ✅     |
| matches               | `matches.ts`               | ✅     |
| group-standings       | `group-standings.ts`       | ✅     |
| second-place-rankings | `second-place-rankings.ts` | ✅     |
| transactions          | `transactions.ts`          | ✅     |
| billing               | `billing.ts`               | ✅     |
| common                | `common.ts`                | ✅     |

---

## Legend

- **✅** — Fully implemented (hook exists in `src/services/`)
- **⏳** — Not implemented
- **⚠️** — Partially implemented (e.g., endpoint exists but hook missing)

## Service Directory Map

```
src/services/
├── auth/ (4 hooks)
│   ├── useGetProfile.ts
│   ├── useLogin.ts
│   ├── useLogout.ts
│   └── useRegister.ts
├── billing/ (6 hooks)
│   ├── useGetCommunityOutstanding.ts
│   ├── useGetCommunityReceipts.ts
│   ├── useGetCommunitySummary.ts
│   ├── useGetPlayerOutstanding.ts
│   ├── useGetPlayerReceipts.ts
│   └── useGetPlayerSummary.ts
├── communities/ (7 hooks)
│   ├── useCommunitiesInfinite.ts
│   ├── useCreateCommunity.ts
│   ├── useDeleteCommunity.ts
│   ├── useGetCommunities.ts
│   ├── useGetCommunity.ts
│   ├── useRestoreCommunity.ts
│   └── useUpdateCommunity.ts
├── courts/ (6 hooks)
│   ├── useCreateCourt.ts
│   ├── useDeleteCourt.ts
│   ├── useGetCourt.ts
│   ├── useGetCourts.ts
│   ├── useRestoreCourt.ts
│   └── useUpdateCourt.ts
├── group-standings/ (2 hooks)
│   ├── useGetAllGroupStandings.ts
│   └── useGetGroupStandings.ts
├── groups/ (6 hooks)
│   ├── useCreateGroup.ts
│   ├── useDeleteGroup.ts
│   ├── useGetGroup.ts
│   ├── useGetGroups.ts
│   ├── useRestoreGroup.ts
│   └── useUpdateGroup.ts
├── matches/ (10 hooks)
│   ├── useCompleteMatch.ts
│   ├── useCorrectScore.ts
│   ├── useCreateMatch.ts
│   ├── useGenerateBracket.ts
│   ├── useGetMatch.ts
│   ├── useGetMatches.ts
│   ├── useSeedMatch.ts
│   ├── useStartMatch.ts
│   ├── useUpdateMatch.ts
│   └── useWalkoverMatch.ts
├── phases/ (6 hooks)
│   ├── useCreatePhase.ts
│   ├── useDeletePhase.ts
│   ├── useGetPhase.ts
│   ├── useGetPhases.ts
│   ├── useRestorePhase.ts
│   └── useUpdatePhase.ts
├── player-pairs/ (6 hooks)
│   ├── useCreatePlayerPair.ts
│   ├── useDeletePlayerPair.ts
│   ├── useGetPlayerPair.ts
│   ├── useGetPlayerPairs.ts
│   ├── useRestorePlayerPair.ts
│   └── useUpdatePlayerPair.ts
├── player-registration/ (5 hooks)
│   ├── useGetRegistrationSummary.ts
│   ├── useGetTournamentPlayer.ts
│   ├── useGetTournamentPlayers.ts
│   ├── useRegisterPlayer.ts
│   └── useUnregisterPlayer.ts
├── players/ (7 hooks)
│   ├── useCreatePlayer.ts
│   ├── useDeletePlayer.ts
│   ├── useGetPlayer.ts
│   ├── useGetPlayers.ts
│   ├── usePlayersInfinite.ts
│   ├── useRestorePlayer.ts
│   └── useUpdatePlayer.ts
├── roles/ (1 hook)
│   └── useGetRoles.ts
├── rounds/ (6 hooks)
│   ├── useCreateRound.ts
│   ├── useDeleteRound.ts
│   ├── useGetRound.ts
│   ├── useGetRounds.ts
│   ├── useRestoreRound.ts
│   └── useUpdateRound.ts
├── second-place-rankings/ (2 hooks)
│   ├── useGenerateSecondPlaceRankings.ts
│   └── useGetSecondPlaceRankings.ts
├── tournaments/ (7 hooks)
│   ├── useCreateTournament.ts
│   ├── useDeleteTournament.ts
│   ├── useGetTournament.ts
│   ├── useGetTournaments.ts
│   ├── useRestoreTournament.ts
│   ├── useTournamentsInfinite.ts
│   └── useUpdateTournament.ts
├── transaction-types/ (2 hooks)
│   ├── useGetTransactionType.ts
│   └── useGetTransactionTypes.ts
├── transactions/ (5 hooks)
│   ├── useCreateTransaction.ts
│   ├── useDeleteTransaction.ts
│   ├── useGetTransaction.ts
│   ├── useGetTransactions.ts
│   └── useUpdateTransaction.ts
├── users/ (6 hooks)
│   ├── useCreateUser.ts
│   ├── useDeleteUser.ts
│   ├── useGetUser.ts
│   ├── useGetUsers.ts
│   ├── useRestoreUser.ts
│   └── useUpdateUser.ts
├── endpoints.ts
├── errorHandler.ts
├── urlBuilder.ts
└── utils.ts
```

---

## Hook Naming Conventions

| HTTP Method   | Endpoint Pattern           | Hook Pattern            | Example                |
| ------------- | -------------------------- | ----------------------- | ---------------------- |
| `GET`         | `/resources`               | `useGet{Resource}s`     | `useGetTournaments`    |
| `GET`         | `/resources/{id}`          | `useGet{Resource}`      | `useGetTournament`     |
| `POST`        | `/resources`               | `useCreate{Resource}`   | `useCreateTournament`  |
| `PUT`/`PATCH` | `/resources/{id}`          | `useUpdate{Resource}`   | `useUpdateTournament`  |
| `DELETE`      | `/resources/{id}`          | `useDelete{Resource}`   | `useDeleteTournament`  |
| `POST`        | `/resources/{id}/restore`  | `useRestore{Resource}`  | `useRestoreTournament` |
| `POST`        | `/resources/{id}/{action}` | `use{Action}{Resource}` | `useStartMatch`        |

---

## Legend

### Service Layer

- **✅** — Hook implemented in `src/services/`
- **⏳** — Hook not implemented
- **⚠️** — Hook partially implemented

### Feature Layer

- **✅** — Component exists in `src/features/{feature}/`
- **⏳** — Component not implemented
- **🚧** — Component in progress

### Route Layer

- **✅** — Route exists in `src/routes/_authenticated/`
- **⏳** — Route not implemented

---

## Re-running This Report

To update this progress document:

```bash
/track-implementation
```

Or manually verify:

```bash
# Count total hooks
find src/services -name "use*.ts" -type f | wc -l

# List all hooks
find src/services -name "use*.ts" -type f | sort

# Check a specific service
ls src/services/tournaments/

# Check feature implementation
ls src/features/

# Check routes
ls src/routes/_authenticated/
```
