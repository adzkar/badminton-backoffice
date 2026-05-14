# Public Viewer App — API Endpoint Types

> Type definitions for all public endpoints used by the Public Tournament Viewer App.
> AI agents should use this file to generate accurate service hooks, types, and validation schemas.

---

## Base URL

```
${import.meta.env.VITE_API_BASE_URL}
```

All endpoints are prefixed with this base URL. No authentication headers required.

---

## Common Types

### ListResponse<T>

```typescript
export interface ListResponse<T> {
  items: T[];
  total: number;
  page?: number;
  page_size?: number;
}
```

### PaginationQuery

```typescript
export interface PaginationQuery {
  page?: number;
  page_size?: number;
}
```

### MatchStatus

```typescript
export type MatchStatus = "pending" | "in_progress" | "completed" | "walkover";
```

---

## Endpoints

### 1. Get Tournament

**Route:** `/`

| Property         | Value                         |
| ---------------- | ----------------------------- |
| **Method**       | `GET`                         |
| **Endpoint**     | `/tournaments/{tournamentId}` |
| **Path Params**  | `tournamentId: string`        |
| **Query Params** | —                             |

**Response Type:**

```typescript
export interface Tournament {
  id: string;
  name: string;
  start_date: string; // ISO date
  end_date: string; // ISO date
  status: "upcoming" | "ongoing" | "completed";
}
```

---

### 2. List Player Pairs

**Route:** `/pairs`

| Property         | Value                                      |
| ---------------- | ------------------------------------------ |
| **Method**       | `GET`                                      |
| **Endpoint**     | `/tournaments/{tournamentId}/player-pairs` |
| **Path Params**  | `tournamentId: string`                     |
| **Query Params** | `ListPairsQuery`                           |

**Query Params Type:**

```typescript
export interface ListPairsQuery extends PaginationQuery {
  community_id?: string;
  search?: string;
  page_size?: number; // default: 20
}
```

**Response Type:**

```typescript
export interface PlayerPair {
  id: string;
  player_1_name: string;
  player_2_name: string;
  community: string;
  status: "active" | "disqualified";
}

// Response: ListResponse<PlayerPair>
```

---

### 3. List Communities

**Route:** `/pairs` (filter dropdown)

| Property         | Value                                     |
| ---------------- | ----------------------------------------- |
| **Method**       | `GET`                                     |
| **Endpoint**     | `/tournaments/{tournamentId}/communities` |
| **Path Params**  | `tournamentId: string`                    |
| **Query Params** | —                                         |

**Response Type:**

```typescript
export interface Community {
  id: string;
  name: string;
}

// Response: Community[]
```

---

### 4. List Phases

**Route:** `/schedule/*` (phase tab bar)

| Property         | Value                                |
| ---------------- | ------------------------------------ |
| **Method**       | `GET`                                |
| **Endpoint**     | `/tournaments/{tournamentId}/phases` |
| **Path Params**  | `tournamentId: string`               |
| **Query Params** | —                                    |

**Response Type:**

```typescript
export interface Phase {
  id: string;
  name: string;
  sequence: number;
  type: "group" | "knockout";
}

// Response: Phase[] (ordered by sequence ascending)
```

---

### 5. List Matches

**Route:** `/schedule/court`, `/schedule/group`, `/schedule/bracket`

| Property         | Value                                 |
| ---------------- | ------------------------------------- |
| **Method**       | `GET`                                 |
| **Endpoint**     | `/tournaments/{tournamentId}/matches` |
| **Path Params**  | `tournamentId: string`                |
| **Query Params** | `ListMatchesQuery`                    |

**Query Params Type:**

```typescript
export interface ListMatchesQuery {
  phase_id: string; // required
  court_id?: string; // for court view
  group_id?: string; // for group view
  round_id?: string; // for bracket view
}
```

**Response Type:**

```typescript
export interface MatchListItem {
  id: string;
  pair_a_id: string;
  pair_b_id: string;
  court_id: string;
  phase_id: string;
  group_id?: string;
  round_id?: string;
  next_match_id?: string; // for bracket tree building
  next_match_slot?: number; // 1 or 2 (position in next match)
  status: MatchStatus;
  scheduled_at: string; // ISO datetime
  completed_at?: string; // ISO datetime
  score?: {
    pair_a: number;
    pair_b: number;
  };
}

// Response: MatchListItem[]
```

---

### 6. Get Match Detail

**Route:** `/matches/$matchId`

| Property         | Value                                           |
| ---------------- | ----------------------------------------------- |
| **Method**       | `GET`                                           |
| **Endpoint**     | `/tournaments/{tournamentId}/matches/{matchId}` |
| **Path Params**  | `tournamentId: string`, `matchId: string`       |
| **Query Params** | —                                               |

**Response Type:**

```typescript
export interface MatchDetail {
  id: string;
  pair_a: {
    id: string;
    player_1_name: string;
    player_2_name: string;
    community: string;
  };
  pair_b: {
    id: string;
    player_1_name: string;
    player_2_name: string;
    community: string;
  };
  court: {
    id: string;
    name: string;
  };
  phase: {
    id: string;
    name: string;
  };
  round?: {
    id: string;
    name: string;
  };
  group?: {
    id: string;
    name: string;
  };
  status: MatchStatus;
  scheduled_at: string;
  completed_at?: string;
  score?: {
    pair_a: number;
    pair_b: number;
  };
  winner_id?: string; // ID of winning pair
}
```

---

### 7. List Courts

**Route:** `/schedule/court`

| Property         | Value                                |
| ---------------- | ------------------------------------ |
| **Method**       | `GET`                                |
| **Endpoint**     | `/tournaments/{tournamentId}/courts` |
| **Path Params**  | `tournamentId: string`               |
| **Query Params** | —                                    |

**Response Type:**

```typescript
export interface Court {
  id: string;
  name: string;
}

// Response: Court[]
```

---

### 8. List Groups

**Route:** `/schedule/group`, `/standings`

| Property         | Value                                |
| ---------------- | ------------------------------------ |
| **Method**       | `GET`                                |
| **Endpoint**     | `/tournaments/{tournamentId}/groups` |
| **Path Params**  | `tournamentId: string`               |
| **Query Params** | —                                    |

**Response Type:**

```typescript
export interface Group {
  id: string;
  name: string;
  phase_id: string;
}

// Response: Group[]
```

---

### 9. List Rounds by Phase

**Route:** `/schedule/bracket`

| Property         | Value                      |
| ---------------- | -------------------------- |
| **Method**       | `GET`                      |
| **Endpoint**     | `/phases/{phaseId}/rounds` |
| **Path Params**  | `phaseId: string`          |
| **Query Params** | —                          |

**Response Type:**

```typescript
export interface Round {
  id: string;
  name: string;
  sequence: number;
  phase_id: string;
}

// Response: Round[] (ordered by sequence)
```

---

### 10. Get Group Standings

**Route:** `/standings` (per-group tab)

| Property         | Value                                                    |
| ---------------- | -------------------------------------------------------- |
| **Method**       | `GET`                                                    |
| **Endpoint**     | `/tournaments/{tournamentId}/groups/{groupId}/standings` |
| **Path Params**  | `tournamentId: string`, `groupId: string`                |
| **Query Params** | —                                                        |

**Response Type:**

```typescript
export interface GroupStanding {
  position: number;
  pair_id: string;
  pair_name: string;
  mp: number; // matches played
  w: number; // wins
  l: number; // losses
  pf: number; // points for
  pa: number; // points against
  pd: number; // points difference
}

// Response: GroupStanding[]
```

---

### 11. Get All Group Standings

**Route:** `/standings` (alternative to per-group)

| Property         | Value                                          |
| ---------------- | ---------------------------------------------- |
| **Method**       | `GET`                                          |
| **Endpoint**     | `/tournaments/{tournamentId}/groups/standings` |
| **Path Params**  | `tournamentId: string`                         |
| **Query Params** | —                                              |

**Response Type:**

```typescript
export interface AllGroupStandings {
  group_id: string;
  group_name: string;
  standings: GroupStanding[];
}

// Response: AllGroupStandings[]
```

---

### 12. Get Player Registration

**Route:** `/register/$playerId`

| Property         | Value                                                         |
| ---------------- | ------------------------------------------------------------- |
| **Method**       | `GET`                                                         |
| **Endpoint**     | `/tournaments/{tournamentId}/player-registrations/{playerId}` |
| **Path Params**  | `tournamentId: string`, `playerId: string`                    |
| **Query Params** | —                                                             |

**Response Type:**

```typescript
export interface PlayerRegistration {
  player_id: string;
  player_name: string;
  community: string;
  tournament_name: string;
  registered_at?: string; // ISO timestamp — undefined if not registered
}
```

---

### 13. Register Player

**Route:** `/register/$playerId` (mutation)

| Property         | Value                                                                  |
| ---------------- | ---------------------------------------------------------------------- |
| **Method**       | `POST`                                                                 |
| **Endpoint**     | `/tournaments/{tournamentId}/player-registrations/{playerId}/register` |
| **Path Params**  | `tournamentId: string`, `playerId: string`                             |
| **Query Params** | —                                                                      |
| **Request Body** | `RegisterPlayerRequest`                                                |

**Request Body Type:**

```typescript
export interface RegisterPlayerRequest {
  device_info: string; // navigator.userAgent
}
```

**Response Type:**

```typescript
export interface RegisterPlayerResponse {
  player_id: string;
  player_name: string;
  community: string;
  tournament_name: string;
  registered_at: string; // ISO timestamp
}
```

---

## Endpoint Usage Matrix

| Endpoint                                   | Page/Feature                                  | Query Key Pattern                    |
| ------------------------------------------ | --------------------------------------------- | ------------------------------------ |
| `GET /tournaments/{id}`                    | HomePage                                      | `['tournament', tournamentId]`       |
| `GET /player-pairs`                        | PairsPage                                     | `['pairs', tournamentId, query]`     |
| `GET /communities`                         | PairsPage (filter)                            | `['communities', tournamentId]`      |
| `GET /phases`                              | Schedule (all views)                          | `['phases', tournamentId]`           |
| `GET /matches`                             | ScheduleCourt, ScheduleGroup, ScheduleBracket | `['matches', tournamentId, query]`   |
| `GET /matches/{id}`                        | MatchDetailPage                               | `['match', matchId]`                 |
| `GET /courts`                              | ScheduleCourt                                 | `['courts', tournamentId]`           |
| `GET /groups`                              | ScheduleGroup, StandingsPage                  | `['groups', tournamentId]`           |
| `GET /phases/{id}/rounds`                  | ScheduleBracket                               | `['rounds', phaseId]`                |
| `GET /groups/{id}/standings`               | StandingsPage                                 | `['standings', 'group', groupId]`    |
| `GET /groups/standings`                    | StandingsPage                                 | `['standings', 'all', tournamentId]` |
| `GET /player-registrations/{id}`           | RegisterPage                                  | `['registration', playerId]`         |
| `POST /player-registrations/{id}/register` | RegisterPage (mutation)                       | N/A (mutation)                       |

---

## AI Agent Implementation Notes

1. **All types use `interface`** — not `type` aliases for objects
2. **Optional fields marked with `?`** — always include when API may omit them
3. **Date/datetime fields are `string`** — ISO 8601 format, use `string` not `Date`
4. **Path params are always `string`** — UUIDs from env or router params
5. **Query params interfaces extend `PaginationQuery`** when pagination applies
6. **Enums are string literal unions** — not `enum` declarations
7. **Response arrays are not wrapped in `ListResponse`** when documented as direct arrays
