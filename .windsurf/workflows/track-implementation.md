---
description: Track API endpoint implementation progress across services, features, and routes
---

# /track-implementation

Track which API endpoints from `docs/api_endpoints.md` have been implemented across the full stack:

1. **Service Layer** - React Query hooks in `src/services/`
2. **Feature Layer** - Pages, forms, modals in `src/features/`
3. **Route Layer** - Route files in `src/routes/`

## Usage

Run with: `/track-implementation`

## Steps

### 1. Parse API Endpoints

// turbo
Extract all endpoints from `docs/api_endpoints.md`:

```bash
grep -E "^### \`(GET|POST|PUT|PATCH|DELETE)" docs/api_endpoints.md | head -20
```

Identify categories by `##` headers and endpoints by `###` headers.

### 2. Scan Service Hooks

// turbo
List all implemented hooks in `src/services/`:

```bash
find src/services -name "use*.ts" -type f | sort
```

Map hook naming convention to endpoints:

- `useGet{Entity}s.ts` → `GET /entities` (list)
- `useGet{Entity}.ts` → `GET /entities/{id}` (detail)
- `useCreate{Entity}.ts` → `POST /entities`
- `useUpdate{Entity}.ts` → `PUT /entities/{id}`
- `useDelete{Entity}.ts` → `DELETE /entities/{id}`
- `useRestore{Entity}.ts` → `POST /entities/{id}/restore`
- `use{Action}{Entity}.ts` → `POST /entities/{id}/{action}`

### 3. Scan Feature Layer

// turbo
Check which features have UI implementations in `src/features/`:

```bash
ls src/features/
```

For each feature directory, check for:

- `{Feature}Page.tsx` - List page with table
- `{Feature}Form.tsx` - Shared form component
- `Create{Feature}.tsx` - Create modal
- `Update{Feature}.tsx` - Update modal
- `Delete{Feature}.tsx` - Delete confirmation
- `Detail{Feature}.tsx` - Detail view
- `index.ts` - Feature barrel export

### 4. Scan Route Layer

// turbo
Check route implementations in `src/routes/_authenticated/`:

```bash
ls src/routes/_authenticated/
```

Map route files to features:

- Route file exists → Feature has navigation route
- Route uses lazy loading → Check for `lazy()` import

### 5. Check Type Coverage

// turbo
Verify types exist in `src/types/`:

```bash
ls src/types/*.ts
```

### 6. Generate Progress Document

// turbo
Create `docs/implementation-progress.md` with the following structure:

**Document Template:**

```markdown
# API Implementation Progress

**Last Updated:** [TIMESTAMP]

## Summary

### Service Layer (Hooks)

| Metric          | Count |
| --------------- | ----- |
| Total Endpoints | 87    |
| Implemented     | 86    |
| Pending         | 1     |
| Coverage        | 98.9% |

### Feature Layer (UI)

| Feature     | Page | Form | Create | Update | Delete | Detail | Route |
| ----------- | ---- | ---- | ------ | ------ | ------ | ------ | ----- |
| Tournaments | ✅   | ✅   | ✅     | ✅     | ✅     | ✅     | ✅    |
| Users       | ✅   | ✅   | ✅     | ✅     | ✅     | ✅     | ✅    |
| Communities | ⏳   | ⏳   | ⏳     | ⏳     | ⏳     | ⏳     | ⏳    |
| ...         | ...  | ...  | ...    | ...    | ...    | ...    | ...   |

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

| Endpoint                                          | Hook                  | Status |
| ------------------------------------------------- | --------------------- | ------ |
| `GET /tournaments/{id}/communities`               | `useGetCommunities`   | ✅     |
| `POST /tournaments/{id}/communities`              | `useCreateCommunity`  | ✅     |
| `GET /tournaments/{id}/communities/{id}`          | `useGetCommunity`     | ✅     |
| `PUT /tournaments/{id}/communities/{id}`          | `useUpdateCommunity`  | ✅     |
| `DELETE /tournaments/{id}/communities/{id}`       | `useDeleteCommunity`  | ✅     |
| `POST /tournaments/{id}/communities/{id}/restore` | `useRestoreCommunity` | ✅     |

### Courts

| Endpoint                                     | Hook              | Status |
| -------------------------------------------- | ----------------- | ------ |
| `GET /tournaments/{id}/courts`               | `useGetCourts`    | ✅     |
| `POST /tournaments/{id}/courts`              | `useCreateCourt`  | ✅     |
| `GET /tournaments/{id}/courts/{id}`          | `useGetCourt`     | ✅     |
| `PUT /tournaments/{id}/courts/{id}`          | `useUpdateCourt`  | ✅     |
| `DELETE /tournaments/{id}/courts/{id}`       | `useDeleteCourt`  | ✅     |
| `POST /tournaments/{id}/courts/{id}/restore` | `useRestoreCourt` | ✅     |

### Groups

| Endpoint                                     | Hook              | Status |
| -------------------------------------------- | ----------------- | ------ |
| `GET /tournaments/{id}/groups`               | `useGetGroups`    | ✅     |
| `POST /tournaments/{id}/groups`              | `useCreateGroup`  | ✅     |
| `GET /tournaments/{id}/groups/{id}`          | `useGetGroup`     | ✅     |
| `PUT /tournaments/{id}/groups/{id}`          | `useUpdateGroup`  | ✅     |
| `DELETE /tournaments/{id}/groups/{id}`       | `useDeleteGroup`  | ✅     |
| `POST /tournaments/{id}/groups/{id}/restore` | `useRestoreGroup` | ✅     |

### Players

| Endpoint                                      | Hook               | Status |
| --------------------------------------------- | ------------------ | ------ |
| `GET /tournaments/{id}/players`               | `useGetPlayers`    | ✅     |
| `POST /tournaments/{id}/players`              | `useCreatePlayer`  | ✅     |
| `GET /tournaments/{id}/players/{id}`          | `useGetPlayer`     | ✅     |
| `PUT /tournaments/{id}/players/{id}`          | `useUpdatePlayer`  | ✅     |
| `DELETE /tournaments/{id}/players/{id}`       | `useDeletePlayer`  | ✅     |
| `POST /tournaments/{id}/players/{id}/restore` | `useRestorePlayer` | ✅     |

### Player Pairs

| Endpoint                                           | Hook                   | Status |
| -------------------------------------------------- | ---------------------- | ------ |
| `GET /tournaments/{id}/player-pairs`               | `useGetPlayerPairs`    | ✅     |
| `POST /tournaments/{id}/player-pairs`              | `useCreatePlayerPair`  | ✅     |
| `GET /tournaments/{id}/player-pairs/{id}`          | `useGetPlayerPair`     | ✅     |
| `PUT /tournaments/{id}/player-pairs/{id}`          | `useUpdatePlayerPair`  | ✅     |
| `DELETE /tournaments/{id}/player-pairs/{id}`       | `useDeletePlayerPair`  | ✅     |
| `POST /tournaments/{id}/player-pairs/{id}/restore` | `useRestorePlayerPair` | ✅     |

### Phases

| Endpoint                                     | Hook              | Status |
| -------------------------------------------- | ----------------- | ------ |
| `GET /tournaments/{id}/phases`               | `useGetPhases`    | ✅     |
| `POST /tournaments/{id}/phases`              | `useCreatePhase`  | ✅     |
| `GET /tournaments/{id}/phases/{id}`          | `useGetPhase`     | ✅     |
| `PUT /tournaments/{id}/phases/{id}`          | `useUpdatePhase`  | ✅     |
| `DELETE /tournaments/{id}/phases/{id}`       | `useDeletePhase`  | ✅     |
| `POST /tournaments/{id}/phases/{id}/restore` | `useRestorePhase` | ✅     |

### Rounds

| Endpoint                                | Hook              | Status |
| --------------------------------------- | ----------------- | ------ |
| `GET /phases/{id}/rounds`               | `useGetRounds`    | ✅     |
| `POST /phases/{id}/rounds`              | `useCreateRound`  | ✅     |
| `GET /phases/{id}/rounds/{id}`          | `useGetRound`     | ✅     |
| `PUT /phases/{id}/rounds/{id}`          | `useUpdateRound`  | ✅     |
| `DELETE /phases/{id}/rounds/{id}`       | `useDeleteRound`  | ✅     |
| `POST /phases/{id}/rounds/{id}/restore` | `useRestoreRound` | ✅     |

### Player Registration

| Endpoint                                                      | Hook                        | Status |
| ------------------------------------------------------------- | --------------------------- | ------ |
| `GET /tournaments/{id}/player-registrations/{id}`             | `useGetPlayerRegistration`  | ✅     |
| `POST /tournaments/{id}/player-registrations/{id}/register`   | `useRegisterPlayer`         | ✅     |
| `GET /tournaments/{id}/player-registrations`                  | `useGetPlayerRegistrations` | ✅     |
| `DELETE /tournaments/{id}/player-registrations/{id}/register` | `useUnregisterPlayer`       | ✅     |
| `GET /tournaments/{id}/player-registrations/summary`          | `useGetRegistrationSummary` | ✅     |

### Matches

| Endpoint                                            | Hook                 | Status |
| --------------------------------------------------- | -------------------- | ------ |
| `GET /tournaments/{id}/matches`                     | `useGetMatches`      | ✅     |
| `POST /tournaments/{id}/matches`                    | `useCreateMatch`     | ✅     |
| `GET /tournaments/{id}/matches/{id}`                | `useGetMatch`        | ✅     |
| `PATCH /tournaments/{id}/matches/{id}`              | `useUpdateMatch`     | ✅     |
| `POST /tournaments/{id}/matches/{id}/seed`          | `useSeedMatch`       | ✅     |
| `POST /tournaments/{id}/matches/{id}/start`         | `useStartMatch`      | ✅     |
| `POST /tournaments/{id}/matches/{id}/complete`      | `useCompleteMatch`   | ✅     |
| `POST /tournaments/{id}/matches/{id}/walkover`      | `useWalkoverMatch`   | ✅     |
| `POST /tournaments/{id}/matches/{id}/correct-score` | `useCorrectScore`    | ✅     |
| `POST /tournaments/{id}/brackets/generate`          | `useGenerateBracket` | ✅     |

### Group Standings

| Endpoint                                      | Hook                      | Status |
| --------------------------------------------- | ------------------------- | ------ |
| `GET /tournaments/{id}/groups/{id}/standings` | `useGetGroupStandings`    | ✅     |
| `GET /tournaments/{id}/groups/standings`      | `useGetAllGroupStandings` | ✅     |

### Second Place Rankings

| Endpoint                                                | Hook                             | Status |
| ------------------------------------------------------- | -------------------------------- | ------ |
| `GET /tournaments/{id}/second-place-rankings`           | `useGetSecondPlaceRankings`      | ✅     |
| `POST /tournaments/{id}/second-place-rankings/generate` | `useGenerateSecondPlaceRankings` | ✅     |

### Transactions

| Endpoint                                     | Hook                   | Status |
| -------------------------------------------- | ---------------------- | ------ |
| `GET /tournaments/{id}/transactions`         | `useGetTransactions`   | ✅     |
| `GET /tournaments/{id}/transactions/{id}`    | `useGetTransaction`    | ✅     |
| `POST /tournaments/{id}/transactions`        | `useCreateTransaction` | ✅     |
| `PUT /tournaments/{id}/transactions/{id}`    | `useUpdateTransaction` | ✅     |
| `DELETE /tournaments/{id}/transactions/{id}` | `useDeleteTransaction` | ✅     |

### Billing

| Endpoint                                                     | Hook                         | Status |
| ------------------------------------------------------------ | ---------------------------- | ------ |
| `GET /tournaments/{id}/billing/players/{id}/outstanding`     | `useGetPlayerOutstanding`    | ✅     |
| `GET /tournaments/{id}/billing/players/{id}/receipts`        | `useGetPlayerReceipts`       | ✅     |
| `GET /tournaments/{id}/billing/players/{id}/summary`         | `useGetPlayerSummary`        | ✅     |
| `GET /tournaments/{id}/billing/communities/{id}/outstanding` | `useGetCommunityOutstanding` | ✅     |
| `GET /tournaments/{id}/billing/communities/{id}/receipts`    | `useGetCommunityReceipts`    | ✅     |
| `GET /tournaments/{id}/billing/communities/{id}/summary`     | `useGetCommunitySummary`     | ✅     |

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

## Service Directory Map
```

src/services/
├── auth/ (5 hooks)
├── billing/ (6 hooks)
├── communities/ (6 hooks)
├── courts/ (6 hooks)
├── group-standings/ (2 hooks)
├── groups/ (6 hooks)
├── matches/ (10 hooks)
├── phases/ (6 hooks)
├── player-pairs/ (6 hooks)
├── player-registration/ (5 hooks)
├── players/ (6 hooks)
├── roles/ (1 hook)
├── rounds/ (6 hooks)
├── second-place-rankings/ (2 hooks)
├── tournaments/ (6 hooks)
├── transaction-types/ (2 hooks)
├── transactions/ (5 hooks)
├── users/ (6 hooks)
└── [utils, endpoints, errorHandler, urlBuilder]

```

```

## Output

The file `docs/implementation-progress.md` is generated/updated with current status.
