# API Endpoints

> **API pin:** contract checked against `adzkar/badminton-tournament-api` at `8a875dc` (`origin/master`, 2026-12-11), including `src/api/router.rs`. Prize sections are maintained separately. Unauthenticated read endpoints live under `/public` and are documented in `docs/PUBLIC_API_ENDPOINTS.md`. `POST /auth/register` still exists in the API but always returns `403` (self-registration is disabled), so it is not documented here.

Legend:

- `R` = Required field
- `O` = Optional field
- Query params with defaults are marked as `(default: X)`

---

## Authentication

### `POST /auth/login` - User login (public)

**Request Payload:**

```json
{
  "email": "string (R)",
  "password": "string (R)"
}
```

**Response:** `LoginResponseDto`

```json
{
  "token": "string",
  "user": {
    "id": "uuid",
    "name": "string",
    "email": "string",
    "roles": ["string"],
    "created_at": "datetime",
    "updated_at": "datetime"
  }
}
```

---

### `POST /auth/logout` - User logout (public)

**Response:** Success message

---

### `GET /auth/profile` - Get user profile (authenticated)

**Response:** `UserProfileDto`

```json
{
  "id": "uuid",
  "name": "string",
  "email": "string",
  "roles": ["string"],
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

---

## Users

### `GET /users` - List users (authenticated, superadmin only)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O) - Search by name/email
- `include_deleted` - boolean (O, default: false)

**Response:** `ListResponse<UserDto>`

```json
{
  "items": [
    {
      "id": "uuid",
      "name": "string",
      "email": "string",
      "roles": ["string"],
      "tournament_ids": ["uuid"],
      "created_at": "datetime",
      "updated_at": "datetime",
      "deleted_at": "datetime | null (set only on soft-deleted users, returned with include_deleted=true)"
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

---

### `POST /users` - Create user (authenticated, superadmin only)

**Request Payload:**

```json
{
  "name": "string (R)",
  "email": "string (R)",
  "password": "string (R)",
  "role_id": "number (R)",
  "tournament_ids": ["uuid (O)"]
}
```

**Response:** `UserDto`

---

### `GET /users/{id}` - Get user by ID (authenticated, superadmin only)

**Response:** `UserDto`

---

### `PUT /users/{id}` - Update user (authenticated, superadmin only)

**Request Payload:**

```json
{
  "name": "string (O)",
  "email": "string (O)",
  "role_id": "number (O)",
  "tournament_ids": ["uuid (O)"]
}
```

**Response:** `UserDto`

---

### `DELETE /users/{id}` - Soft delete user (authenticated, superadmin only)

**Response:** Success message

---

### `POST /users/{id}/restore` - Restore deleted user (authenticated, superadmin only)

**Response:** `UserDto`

---

## Roles

### `GET /roles` - List roles (authenticated, superadmin only)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O)

**Response:** `ListResponse<RoleListDto>`

```json
{
  "items": [
    {
      "id": 0,
      "name": "string"
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

---

## Transaction Types

### `GET /transaction-types` - List transaction types (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O)

**Response:** `ListResponse<TransactionTypeDto>`

```json
{
  "items": [
    {
      "id": 0,
      "name": "string"
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

---

### `GET /transaction-types/{id}` - Get transaction type by ID (authenticated, admin and superadmin)

**Response:** `TransactionTypeDto`

```json
{
  "id": 0,
  "name": "string"
}
```

---

## Tournaments

### `GET /tournaments` - List tournaments (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O) - Search by name
- `include_deleted` - boolean (O, default: false)

**Response:** `ListResponse<TournamentDto>`

```json
{
  "items": [
    {
      "id": "uuid",
      "name": "string",
      "started_at": "date",
      "ended_at": "date",
      "registration_fee": 0,
      "shuttle_deposit": 0,
      "shuttle_price": 0,
      "status": "string",
      "created_by": "uuid",
      "created_at": "datetime",
      "updated_at": "datetime",
      "deleted_at": "datetime"
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

---

### `POST /tournaments` - Create tournament (authenticated, superadmin only)

**Request Payload:**

```json
{
  "name": "string (R)",
  "started_at": "date (O)",
  "ended_at": "date (O)",
  "registration_fee": "number (O, default: 0)",
  "shuttle_deposit": "number (O, default: 0)",
  "shuttle_price": "number (O, default: 0)",
  "status": "string (O, default: 'draft')"
}
```

**Response:** `TournamentDto`

---

### `GET /tournaments/{id}` - Get tournament by ID (authenticated, admin and superadmin)

**Response:** `TournamentDto`

---

### `PUT /tournaments/{id}` - Update tournament (authenticated, superadmin only)

**Request Payload:**

```json
{
  "name": "string (O)",
  "started_at": "date (O, null to clear)",
  "ended_at": "date (O, null to clear)",
  "registration_fee": "number (O)",
  "shuttle_deposit": "number (O)",
  "shuttle_price": "number (O)",
  "status": "string (O)"
}
```

**Response:** `TournamentDto`

---

### `DELETE /tournaments/{id}` - Soft delete tournament (authenticated, superadmin only)

**Response:** Success message

---

### `POST /tournaments/{id}/restore` - Restore tournament (authenticated, superadmin only)

**Response:** `TournamentDto`

---

## Communities

### `GET /tournaments/{tournament_id}/communities` - List communities (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O) - Search by name
- `include_deleted` - boolean (O, default: false)

**Response:** `ListResponse<CommunityDto>`

```json
{
  "items": [
    {
      "id": "uuid",
      "tournament_id": "uuid",
      "name": "string",
      "created_at": "datetime",
      "updated_at": "datetime",
      "deleted_at": "datetime"
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

---

### `POST /tournaments/{tournament_id}/communities` - Create community (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "name": "string (R)"
}
```

**Response:** `CommunityDto`

---

### `GET /tournaments/{tournament_id}/communities/{id}` - Get community by ID (authenticated, admin and superadmin)

**Response:** `CommunityDto`

---

### `PUT /tournaments/{tournament_id}/communities/{id}` - Update community (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "name": "string (O)"
}
```

**Response:** `CommunityDto`

---

### `DELETE /tournaments/{tournament_id}/communities/{id}` - Soft delete community (authenticated, admin and superadmin)

**Response:** Success message

---

### `POST /tournaments/{tournament_id}/communities/{id}/restore` - Restore deleted community (authenticated, admin and superadmin)

**Response:** `CommunityDto`

---

## Courts

### `GET /tournaments/{tournament_id}/courts` - List courts (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O) - Search by name
- `include_deleted` - boolean (O, default: false)

**Response:** `ListResponse<CourtDto>`

```json
{
  "items": [
    {
      "id": "uuid",
      "tournament_id": "uuid",
      "name": "string",
      "deleted_at": "datetime"
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

---

### `POST /tournaments/{tournament_id}/courts` - Create court (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "name": "string (R)"
}
```

**Response:** `CourtDto`

---

### `GET /tournaments/{tournament_id}/courts/{id}` - Get court by ID (authenticated, admin and superadmin)

**Response:** `CourtDto`

---

### `PUT /tournaments/{tournament_id}/courts/{id}` - Update court (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "name": "string (O)"
}
```

**Response:** `CourtDto`

---

### `DELETE /tournaments/{tournament_id}/courts/{id}` - Soft delete court (authenticated, admin and superadmin)

**Response:** Success message

---

### `POST /tournaments/{tournament_id}/courts/{id}/restore` - Restore deleted court (authenticated, admin and superadmin)

**Response:** `CourtDto`

---

## Groups

### `GET /tournaments/{tournament_id}/groups` - List groups (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O) - Search by name
- `include_deleted` - boolean (O, default: false)

**Response:** `ListResponse<GroupDto>`

```json
{
  "items": [
    {
      "id": "uuid",
      "tournament_id": "uuid",
      "name": "string",
      "members": [
        {
          "id": "uuid",
          "pair_id": "uuid",
          "player1": {
            "id": "uuid",
            "name": "string",
            "community": "string"
          },
          "player2": {
            "id": "uuid",
            "name": "string",
            "community": "string"
          }
        }
      ],
      "created_at": "datetime",
      "updated_at": "datetime",
      "deleted_at": "datetime"
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

---

### `POST /tournaments/{tournament_id}/groups` - Create group (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "name": "string (R) - 1-10 characters",
  "pair_ids": ["uuid (R) - non-empty, no duplicates"]
}
```

**Response:** `GroupDto`

---

### `GET /tournaments/{tournament_id}/groups/{id}` - Get group by ID (authenticated, admin and superadmin)

**Response:** `GroupDto`

---

### `PUT /tournaments/{tournament_id}/groups/{id}` - Update group (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "name": "string (O) - 1-10 characters",
  "pair_ids": ["uuid (O) - if provided, replaces all existing members"]
}
```

**Response:** `GroupDto`

---

### `DELETE /tournaments/{tournament_id}/groups/{id}` - Soft delete group (authenticated, admin and superadmin)

**Response:** Success message

---

### `POST /tournaments/{tournament_id}/groups/{id}/restore` - Restore deleted group (authenticated, admin and superadmin)

**Response:** `GroupDto`

---

## Players

### `GET /tournaments/{tournament_id}/players` - List players (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O) - Search by name
- `include_deleted` - boolean (O, default: false)
- `community_id` - uuid (O) - Filter by community

**Response:** `ListResponse<PlayerDto>`

```json
{
  "items": [
    {
      "id": "uuid",
      "tournament_id": "uuid",
      "community": {
        "id": "uuid",
        "name": "string"
      },
      "name": "string",
      "phone": "string",
      "registration": {
        "registered": true,
        "registered_at": "datetime"
      },
      "created_at": "datetime",
      "updated_at": "datetime",
      "deleted_at": "datetime"
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

---

### `POST /tournaments/{tournament_id}/players` - Create player (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "community_id": "uuid (R)",
  "name": "string (R)",
  "phone": "string (O)"
}
```

**Response:** `PlayerDto`

---

### `GET /tournaments/{tournament_id}/players/{id}` - Get player by ID (authenticated, admin and superadmin)

**Response:** `PlayerDto`

---

### `PUT /tournaments/{tournament_id}/players/{id}` - Update player (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "community_id": "uuid (O)",
  "name": "string (O)",
  "phone": "string (O)"
}
```

**Response:** `PlayerDto`

---

### `DELETE /tournaments/{tournament_id}/players/{id}` - Soft delete player (authenticated, admin and superadmin)

**Response:** Success message

---

### `POST /tournaments/{tournament_id}/players/{id}/restore` - Restore deleted player (authenticated, admin and superadmin)

**Response:** `PlayerDto`

---

## Player Pairs

### `GET /tournaments/{tournament_id}/player-pairs` - List player pairs (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O) - Search by player name
- `include_deleted` - boolean (O, default: false)
- `community_id` - uuid (O) - Filter by community

**Response:** `ListResponse<PlayerPairDto>`

```json
{
  "items": [
    {
      "id": "uuid",
      "tournament_id": "uuid",
      "player1": {
        "id": "string",
        "name": "string",
        "registration": {
          "registered": true,
          "registered_at": "datetime"
        },
        "community": {
          "id": "uuid",
          "name": "string"
        }
      },
      "player2": {
        "id": "string",
        "name": "string",
        "registration": {
          "registered": true,
          "registered_at": "datetime"
        },
        "community": {
          "id": "uuid",
          "name": "string"
        }
      },
      "status": "active | disqualified",
      "notes": "string",
      "created_at": "datetime",
      "updated_at": "datetime",
      "deleted_at": "datetime"
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

---

### `POST /tournaments/{tournament_id}/player-pairs` - Create player pair (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "player1_id": "uuid (R)",
  "player2_id": "uuid (R)",
  "status": "active | disqualified (R)",
  "notes": "string (O)"
}
```

**Response:** `PlayerPairDto`

---

### `GET /tournaments/{tournament_id}/player-pairs/{id}` - Get player pair by ID (authenticated, admin and superadmin)

**Response:** `PlayerPairDto`

---

### `PUT /tournaments/{tournament_id}/player-pairs/{id}` - Update player pair (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "player1_id": "uuid (O)",
  "player2_id": "uuid (O)",
  "status": "active | disqualified (O)",
  "notes": "string (O)"
}
```

**Response:** `PlayerPairDto`

---

### `DELETE /tournaments/{tournament_id}/player-pairs/{id}` - Soft delete player pair (authenticated, admin and superadmin)

**Response:** Success message

---

### `POST /tournaments/{tournament_id}/player-pairs/{id}/restore` - Restore deleted player pair (authenticated, admin and superadmin)

**Response:** `PlayerPairDto`

---

## Phases

### `GET /tournaments/{tournament_id}/phases` - List phases (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O) - Search by name
- `include_deleted` - boolean (O, default: false)

**Response:** `ListResponse<PhaseDto>`

```json
{
  "items": [
    {
      "id": "uuid",
      "tournament_id": "uuid",
      "phase_type": "group | knockout",
      "name": "string",
      "sequence": 1,
      "created_at": "datetime",
      "updated_at": "datetime",
      "deleted_at": "datetime"
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

`sequence` is a signed 16-bit integer (`smallint`) constrained to positive values. Valid phase orders are whole numbers from 1 through 32767.

---

### `POST /tournaments/{tournament_id}/phases` - Create phase (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "phase_type": "group | knockout (R)",
  "name": "string (R)",
  "sequence": "number (R)"
}
```

**Response:** `PhaseDto`

---

### `GET /tournaments/{tournament_id}/phases/{id}` - Get phase by ID (authenticated, admin and superadmin)

**Response:** `PhaseDto`

---

### `PUT /tournaments/{tournament_id}/phases/{id}` - Update phase (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "phase_type": "group | knockout (O)",
  "name": "string (O)",
  "sequence": "number (O)",
  "second_place_slots": "number (O)"
}
```

**Response:** `PhaseDto`

---

### `DELETE /tournaments/{tournament_id}/phases/{id}` - Soft delete phase (authenticated, admin and superadmin)

**Response:** Success message

---

### `POST /tournaments/{tournament_id}/phases/{id}/restore` - Restore deleted phase (authenticated, admin and superadmin)

**Response:** `PhaseDto`

---

## Rounds

### `GET /phases/{phase_id}/rounds` - List rounds (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O) - Search by name
- `include_deleted` - boolean (O, default: false)

**Response:** `ListResponse<RoundDto>`

```json
{
  "items": [
    {
      "id": "uuid",
      "phase": {
        "id": "uuid",
        "name": "string"
      },
      "name": "string",
      "sequence": 0,
      "created_at": "datetime",
      "updated_at": "datetime",
      "deleted_at": "datetime"
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

---

### `POST /phases/{phase_id}/rounds` - Create round (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "name": "string (R)",
  "sequence": "number (R)"
}
```

**Response:** `RoundDto`

---

### `GET /phases/{phase_id}/rounds/{id}` - Get round by ID (authenticated, admin and superadmin)

**Response:** `RoundDto`

---

### `PUT /phases/{phase_id}/rounds/{id}` - Update round (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "name": "string (O)",
  "sequence": "number (O)"
}
```

**Response:** `RoundDto`

---

### `DELETE /phases/{phase_id}/rounds/{id}` - Soft delete round (authenticated, admin and superadmin)

**Response:** Success message

---

### `POST /phases/{phase_id}/rounds/{id}/restore` - Restore deleted round (authenticated, admin and superadmin)

**Response:** `RoundDto`

---

## Player Registration

### `GET /tournaments/{tournament_id}/player-registrations/{player_id}` - Get tournament player (authenticated, admin and superadmin)

**Response:** `TournamentPlayerDetailDto`

```json
{
  "id": "uuid",
  "name": "string",
  "community": "string",
  "tournament": {
    "id": "uuid",
    "name": "string"
  },
  "registration": {
    "registered": true,
    "registered_at": "datetime"
  }
}
```

---

### `POST /tournaments/{tournament_id}/player-registrations/{player_id}/register` - Register player (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "device_info": "string (O)"
}
```

**Response:** `RegistrationDto`

```json
{
  "player_id": "uuid",
  "tournament_id": "uuid",
  "registered_at": "datetime",
  "registered_by": "string",
  "device_info": "string"
}
```

---

### `GET /tournaments/{tournament_id}/player-registrations` - List tournament players (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O) - Search by name
- `include_deleted` - boolean (O, default: false)

**Response:** `ListResponse<TournamentPlayerDto>`

```json
{
  "items": [
    {
      "id": "uuid",
      "name": "string",
      "community": "string",
      "registration": {
        "registered": true,
        "registered_at": "datetime"
      }
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

---

### `DELETE /tournaments/{tournament_id}/player-registrations/{player_id}/register` - Delete registration (authenticated, admin and superadmin)

**Response:** Success message

---

### `GET /tournaments/{tournament_id}/player-registrations/summary` - Get registration summary (authenticated, admin and superadmin)

**Response:** `RegistrationSummaryDto`

```json
{
  "total_players": 0,
  "registered": 0,
  "unregistered": 0,
  "registration_rate": 0.0
}
```

---

## Matches

`MatchStatus` is one of `created` (legacy rows), `pending`, `ongoing`, `completed` or `walkover`. `next_match_slot` is one of `pair_a` or `pair_b`. Unless an endpoint says otherwise, match responses are `SuccessResponse` objects (`{ message, data }`) and the examples below describe `data`.

`MatchDto` is the nested read shape returned by the list and detail endpoints. `pair_a`, `pair_b`, `court`, `points_to_win`, `shuttles_used`, the result fields (`winner_id`, `loser_id`, `winner_score`, `loser_score`, `walkover_reason`) and the schedule/bracket fields (`next_match_id`, `next_match_slot`, `scheduled_at`, `started_at`, `completed_at`) are nullable.

```json
{
  "id": "uuid",
  "tournament_id": "uuid",
  "round_id": { "id": "uuid", "name": "string" },
  "pair_a": "MatchPairDto | null",
  "pair_b": "MatchPairDto | null",
  "winner_id": "uuid",
  "loser_id": "uuid",
  "winner_score": 0,
  "loser_score": 0,
  "next_match_id": "uuid",
  "next_match_slot": "pair_a",
  "court": { "id": "uuid", "name": "string" },
  "points_to_win": 0,
  "shuttles_used": 0,
  "scheduled_at": "datetime",
  "started_at": "datetime",
  "completed_at": "datetime",
  "status": "pending",
  "walkover_reason": "string",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

`MatchPairDto` (`player_1`, `player_2` and `group` nullable):

```json
{
  "id": "uuid",
  "player_1": "MatchPlayerDto | null",
  "player_2": "MatchPlayerDto | null",
  "group": { "id": "uuid", "name": "string" }
}
```

`MatchPlayerDto` (`community` nullable):

```json
{
  "id": "uuid",
  "name": "string",
  "community": { "id": "uuid", "name": "string" }
}
```

`MatchListDto` is the flat save shape returned by create, update, seed, unseed, start, complete, walkover, reset and clear-schedule. Despite the name, it is not the list-read shape. It carries ids rather than nested round, pair or court objects; every uuid/number/datetime/string field except `id`, `tournament_id`, `round_id`, `status`, `created_at` and `updated_at` is nullable.

```json
{
  "id": "uuid",
  "tournament_id": "uuid",
  "round_id": "uuid",
  "pair_a_id": "uuid",
  "pair_b_id": "uuid",
  "winner_id": "uuid",
  "loser_id": "uuid",
  "winner_score": 0,
  "loser_score": 0,
  "next_match_id": "uuid",
  "next_match_slot": "pair_a",
  "court_id": "uuid",
  "points_to_win": 0,
  "shuttles_used": 0,
  "scheduled_at": "datetime",
  "started_at": "datetime",
  "completed_at": "datetime",
  "status": "pending",
  "walkover_reason": "string",
  "player_a_id": "uuid",
  "player_a2_id": "uuid",
  "player_b_id": "uuid",
  "player_b2_id": "uuid",
  "community_a_id": "uuid",
  "community_b_id": "uuid",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### `GET /tournaments/{tournament_id}/matches` - List matches (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `phase_id` - uuid (O) - Filter by phase
- `round_id` - uuid (O) - Filter by round
- `status` - string (O) - Filter by status (`created`, `pending`, `ongoing`, `completed` or `walkover`)
- `court_id` - uuid (O) - Filter by court
- `pair_id` - uuid (O) - Filter by pair (either A or B)
- `player_id` - uuid (O) - Filter by player (any of the 4 positions)
- `community_id` - uuid (O) - Filter by community
- `date` - date (O) - Filter by scheduled date

**Response:** `ListResponse<MatchDto>` — each item uses the nested read shape above.

---

### `POST /tournaments/{tournament_id}/matches` - Create match (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "round_id": "uuid (R)",
  "next_match_id": "uuid (O)",
  "next_match_slot": "pair_a | pair_b (O)",
  "pair_a_id": "uuid (O)",
  "pair_b_id": "uuid (O)",
  "court_id": "uuid (O)",
  "points_to_win": "number (O)",
  "scheduled_at": "datetime (O)",
  "shuttles_used": "number (O)"
}
```

**Response:** `MatchListDto` (flat save shape)

---

### `GET /tournaments/{tournament_id}/matches/{id}` - Get match by ID (authenticated, admin and superadmin)

**Response:** `MatchDto` (nested read shape)

---

### `PATCH /tournaments/{tournament_id}/matches/{id}` - Update match (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "court_id": "uuid (O)",
  "scheduled_at": "datetime (O)",
  "points_to_win": "number (O)",
  "shuttles_used": "number (O)"
}
```

**Response:** `MatchListDto` (flat save shape)

---

### `POST /tournaments/{tournament_id}/matches/{id}/seed` - Seed match (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "pair_a_id": "uuid (O)",
  "pair_b_id": "uuid (O)"
}
```

**Response:** `MatchListDto` (flat save shape)

---

### `DELETE /tournaments/{tournament_id}/matches/{id}/seed/a` - Unseed slot A (authenticated, admin and superadmin)

Clears `pair_a_id` from the match.

**Response:** `MatchListDto` (flat save shape)

---

### `DELETE /tournaments/{tournament_id}/matches/{id}/seed/b` - Unseed slot B (authenticated, admin and superadmin)

Clears `pair_b_id` from the match.

**Response:** `MatchListDto` (flat save shape)

---

### `POST /tournaments/{tournament_id}/matches/{id}/start` - Start match (authenticated, admin and superadmin)

**Response:** `MatchListDto` (flat save shape)

---

### `POST /tournaments/{tournament_id}/matches/{id}/complete` - Complete match (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "winner_id": "uuid (R)",
  "winner_score": "number (R)",
  "loser_score": "number (R)",
  "shuttles_used": "number (O)"
}
```

Omitting `shuttles_used` clears the stored value to `null`.

**Response:** `MatchListDto` (flat save shape)

---

### `POST /tournaments/{tournament_id}/matches/{id}/walkover` - Walkover match (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "winner_id": "uuid (R)",
  "walkover_reason": "string (R)",
  "shuttles_used": "number (O)"
}
```

The API stores `winner_score` as the match's `points_to_win` (default 21 when unset) and `loser_score` as 0. Omitting `shuttles_used` preserves the stored value.

**Response:** `MatchListDto` (flat save shape)

---

### `POST /tournaments/{tournament_id}/matches/{id}/correct-score` - Correct score of a completed match (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "winner_id": "uuid (R)",
  "winner_score": "number (R)",
  "loser_score": "number (R)",
  "shuttles_used": "number (O)"
}
```

Omitting `shuttles_used` preserves the stored value.

**Response:** `CorrectedMatchDto` — the flat `MatchListDto` fields plus `manual_prize_review_required: boolean` at the same level. The flag is true when a terminal downstream match was reset or the corrected match has no `next_match_id`, so prize payouts need a manual check.

---

### `POST /tournaments/{tournament_id}/matches/{id}/reset` - Reset match (authenticated, admin and superadmin)

Resets a match to `pending` and clears its result.

**Response:** `MatchListDto` (flat save shape)

---

### `POST /tournaments/{tournament_id}/matches/{id}/clear-schedule` - Clear match schedule (authenticated, admin and superadmin)

Clears `scheduled_at` and `court_id` from the match.

**Response:** `MatchListDto` (flat save shape)

---

### `POST /tournaments/{tournament_id}/brackets/generate` - Generate bracket (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "phase_id": "uuid (R)",
  "rounds": [
    {
      "name": "string (R)",
      "sequence": "number (R)",
      "match_count": "number (R)",
      "points_to_win": "number (R)"
    }
  ],
  "second_place_slots": "number (R)",
  "include_third_place_match": "boolean (R)"
}
```

**Response:** `GeneratedBracketDto` — unlike the other match endpoints, this response body is the bare object below, not wrapped in the usual success envelope. In each generated match, `next_match_id` and `next_match_slot` are nullable (terminal matches have neither).

```json
{
  "phase_id": "uuid",
  "rounds_created": 0,
  "matches_created": 0,
  "rounds": [
    {
      "id": "uuid",
      "name": "string",
      "sequence": 0,
      "matches": [
        {
          "id": "uuid",
          "next_match_id": "uuid",
          "next_match_slot": "pair_a"
        }
      ]
    }
  ]
}
```

---

## Group Standings

### `GET /tournaments/{tournament_id}/groups/{group_id}/standings` - Get group standings (authenticated, admin and superadmin)

**Response:** `Array<GroupStandingDto>`

```json
[
  {
    "id": "uuid",
    "group_id": "uuid",
    "pair_id": "uuid",
    "matches_played": 0,
    "wins": 0,
    "losses": 0,
    "pf": 0,
    "pa": 0,
    "pd": 0,
    "position": 0,
    "tiebreak_method": "string",
    "updated_at": "datetime"
  }
]
```

---

### `GET /tournaments/{tournament_id}/groups/standings` - Get all group standings (authenticated, admin and superadmin)

**Response:** `Array<AllGroupStandingsDto>`

```json
[
  {
    "group_id": "uuid",
    "group_name": "string",
    "standings": [
      {
        "id": "uuid",
        "group_id": "uuid",
        "pair_id": "uuid",
        "matches_played": 0,
        "wins": 0,
        "losses": 0,
        "pf": 0,
        "pa": 0,
        "pd": 0,
        "position": 0,
        "tiebreak_method": "string",
        "updated_at": "datetime"
      }
    ]
  }
]
```

---

## Second Place Rankings

### `GET /tournaments/{tournament_id}/second-place-rankings` - Get second place rankings (authenticated, admin and superadmin)

**Response:** `Array<SecondPlaceRankingDto>`

```json
[
  {
    "id": "uuid",
    "tournament_id": "uuid",
    "pair_id": "uuid",
    "group_id": "uuid",
    "rank": 0,
    "advancement": "string",
    "updated_at": "datetime"
  }
]
```

---

### `POST /tournaments/{tournament_id}/second-place-rankings/generate` - Generate second place rankings (authenticated, admin and superadmin)

**Response:** `Array<SecondPlaceRankingDto>`

---

## Prize Configuration

Gross prize per pair at each rank. Admin (assigned tournaments) and superadmin only; viewers have no access. Amounts are integer IDR.

`TournamentPrizeDto`:

```json
{
  "id": "uuid",
  "tournament_id": "uuid",
  "rank": 1,
  "amount": 0,
  "max_pairs": 1,
  "created_at": "datetime",
  "updated_at": "datetime",
  "deleted_at": "datetime | null"
}
```

### `GET /tournaments/{tournament_id}/prize-configs` - List prize configs (authenticated, admin and superadmin)

**Query Parameters:**

- `include_deleted` - boolean (O, default: false)

**Response:** plain array in `data` ordered by rank (not paginated): `{ "message": "string", "data": TournamentPrizeDto[] }`

---

### `POST /tournaments/{tournament_id}/prize-configs` - Create prize config (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "rank": "number (R, >= 1)",
  "amount": "number (R, >= 0)",
  "max_pairs": "number (O, >= 1, default: 1)"
}
```

**Response:** `TournamentPrizeDto`. A second live config for the same rank returns `409`; unknown fields return `400`.

---

### `GET /tournaments/{tournament_id}/prize-configs/{id}` - Get prize config by ID (authenticated, admin and superadmin)

**Response:** `TournamentPrizeDto`

---

### `PUT /tournaments/{tournament_id}/prize-configs/{id}` - Update prize config (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "amount": "number (O)",
  "max_pairs": "number (O)"
}
```

`rank` is immutable (unknown field, `400`): delete and recreate to move it.

**Response:** `TournamentPrizeDto`

---

### `DELETE /tournaments/{tournament_id}/prize-configs/{id}` - Soft delete prize config (authenticated, admin and superadmin)

**Response:** Success message. Returns `409` while live prize ranks hold the rank.

---

### `POST /tournaments/{tournament_id}/prize-configs/{id}/restore` - Restore deleted prize config (authenticated, admin and superadmin)

**Response:** `TournamentPrizeDto`

---

## Prize Ranks

Placement of a pair at a rank, with system-calculated prize money. Admin (assigned tournaments) and superadmin only; viewers have no access. Amounts are integer IDR.

- `gross_amount` is the rank's configured `amount`; `shuttle_deduction` is the pair's unsettled shuttle usage (each player's `max(usage - paid, 0)`, summed), capped at gross; `net_amount = gross_amount - shuttle_deduction`.
- **Live vs frozen:** reads of an unpaid row recalculate the amounts from the live prize config and current billing. A row whose rank has no live config (legacy data, or a deleted row whose config is gone) shows its stored snapshot. A paid row (`paid_at` set) shows the payout frozen at mark-paid and is locked: update, delete and restore return `409` until the payout is voided.
- `voided_at` / `voided_by` record the last void; mark-paid clears them.

`PrizeRankDto`:

```json
{
  "id": "uuid",
  "tournament_id": "uuid",
  "rank": 1,
  "pair_id": "uuid",
  "player1": { "id": "uuid", "name": "string", "community": "string" },
  "player2": { "id": "uuid", "name": "string", "community": "string" },
  "gross_amount": 0,
  "shuttle_deduction": 0,
  "net_amount": 0,
  "paid_at": "datetime | null",
  "paid_by": "uuid | null",
  "voided_at": "datetime | null",
  "voided_by": "uuid | null",
  "created_at": "datetime",
  "deleted_at": "datetime | null"
}
```

### `GET /tournaments/{tournament_id}/prize-ranks` - List prize ranks (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `include_deleted` - boolean (O, default: false)

**Response:** `ListResponse<PrizeRankDto>`, ordered by rank.

---

### `POST /tournaments/{tournament_id}/prize-ranks` - Create prize rank (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "rank": "number (R, >= 1)",
  "pair_id": "uuid (R, live pair of this tournament)"
}
```

Money fields are rejected as unknown fields (`400`).

**Response:** `PrizeRankDto`. `400` invalid rank or rank without a live prize config; `404` pair not found; `409` rank already holds `max_pairs` pairs, or the pair already has a live prize rank.

---

### `GET /tournaments/{tournament_id}/prize-ranks/{id}` - Get prize rank by ID (authenticated, admin and superadmin)

**Response:** `PrizeRankDto`

---

### `PUT /tournaments/{tournament_id}/prize-ranks/{id}` - Update prize rank (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "rank": "number (O, >= 1)",
  "pair_id": "uuid (O)"
}
```

Money fields are rejected as unknown fields (`400`).

**Response:** `PrizeRankDto`. Same `400`/`404`/`409` cases as create; `409` when the row is paid.

---

### `DELETE /tournaments/{tournament_id}/prize-ranks/{id}` - Soft delete prize rank (authenticated, admin and superadmin)

**Response:** Success message. `409` when already deleted or paid.

---

### `POST /tournaments/{tournament_id}/prize-ranks/{id}/restore` - Restore deleted prize rank (authenticated, admin and superadmin)

Recalculates the amounts from the current config and billing.

**Response:** `PrizeRankDto`. `400` rank without a live prize config; `409` not deleted, paid, rank full, or the pair already has a live prize rank.

---

### `POST /tournaments/{tournament_id}/prize-ranks/{id}/mark-paid` - Mark prize rank as paid (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "payment_method": "string (R, 'cash' | 'transfer')"
}
```

Recalculates the amounts at confirm time, freezes them on the row (`paid_at`, `paid_by`; clears `voided_at`/`voided_by`) and writes the payout ledger rows linked by `prize_rank_id`: per player a negative prize-payout row (`transaction_type` 4; gross split, player 1 gets the remainder) and a positive shuttle-deposit row (`transaction_type` 2) for that player's own deduction. Zero amounts write no row. Unknown fields return `400`.

**Response:** `PrizeRankDto` (frozen values). `400` invalid payment method or rank without a live prize config; `404` row not found or deleted; `409` already paid.

---

### `POST /tournaments/{tournament_id}/prize-ranks/{id}/void-payout` - Void prize payout (authenticated, admin and superadmin)

No request body. Soft-deletes the payout ledger rows, clears `paid_at`/`paid_by`, sets `voided_at`/`voided_by` and unlocks the row (amounts go back to live).

**Response:** `PrizeRankDto`. `404` row not found or deleted; `409` not paid.

---

## Transactions

### `GET /tournaments/{tournament_id}/transactions` - List transactions (authenticated, admin and superadmin)

**Query Parameters:**

- `page` - number (O, default: 1)
- `page_size` - number (O, default: 10)
- `search` - string (O) - Search by player name
- `include_deleted` - boolean (O, default: false)
- `player_id` - uuid (O) - Filter by player
- `transaction_type` - number (O) - Filter by transaction type ID

**Response:** `ListResponse<TransactionDto>`

```json
{
  "items": [
    {
      "id": "uuid",
      "tournament_id": "uuid",
      "player_id": "uuid",
      "player_name": "string",
      "community_name": "string",
      "transaction_type": 0,
      "transaction_type_name": "string",
      "payment_method": "string",
      "amount": 0,
      "running_balance": 0,
      "notes": "string",
      "transacted_at": "date",
      "created_by": "uuid",
      "created_at": "datetime",
      "updated_at": "datetime",
      "deleted_at": "datetime",
      "prize_rank_id": "uuid | null"
    }
  ],
  "total": 0,
  "page": 1,
  "limit": 10
}
```

---

### `GET /tournaments/{tournament_id}/transactions/{id}` - Get transaction by ID (authenticated, admin and superadmin)

**Response:** `TransactionDto`

---

### `POST /tournaments/{tournament_id}/transactions` - Create transaction (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "player_id": "uuid (R)",
  "transaction_type": "number (R)",
  "payment_method": "string (R)",
  "amount": "number (R)",
  "notes": "string (O)",
  "transacted_at": "date (R)"
}
```

**Response:** `TransactionDto`

---

### `PUT /tournaments/{tournament_id}/transactions/{id}` - Update transaction (authenticated, admin and superadmin)

**Request Payload:**

```json
{
  "player_id": "uuid (O)",
  "transaction_type": "number (O)",
  "payment_method": "string (O)",
  "amount": "number (O)",
  "notes": "string (O)",
  "transacted_at": "date (O)"
}
```

**Response:** `TransactionDto`

---

### `DELETE /tournaments/{tournament_id}/transactions/{id}` - Soft delete transaction (authenticated, admin and superadmin)

**Response:** Success message

---

### `POST /tournaments/{tournament_id}/transactions/{id}/restore` - Restore transaction (authenticated, admin and superadmin)

Restores a soft-deleted transaction. Payout-linked rows (`prize_rank_id` set) are locked and return `409`; void the prize payout instead.

**Response:** `TransactionDto`

---

## Billing

### `GET /tournaments/{tournament_id}/billing/players/{player_id}/outstanding` - Get player outstanding payments (authenticated, admin and superadmin)

Retrieves all outstanding charges for a specific player in a tournament, including registration fees, shuttle deposits, and other unpaid items.

**Path Parameters:**

- `tournament_id` (R): Tournament UUID
- `player_id` (R): Player UUID

**Response:** `PlayerOutstandingResponse`

---

### `GET /tournaments/{tournament_id}/billing/players/{player_id}/receipts` - Get player payment receipts (authenticated, admin and superadmin)

Retrieves all payment receipts for a specific player in a tournament, showing transaction details, payment methods, and timestamps.

**Path Parameters:**

- `tournament_id` (R): Tournament UUID
- `player_id` (R): Player UUID

**Response:** `PlayerReceiptsResponse`

---

### `GET /tournaments/{tournament_id}/billing/players/{player_id}/summary` - Get player billing summary (authenticated, admin and superadmin)

Provides a comprehensive billing summary for a specific player, including registration fees, shuttle cock usage, overall balance, and payment status.

**Path Parameters:**

- `tournament_id` (R): Tournament UUID
- `player_id` (R): Player UUID

**Response:** `PlayerBillingSummaryResponse`

---

### `GET /tournaments/{tournament_id}/billing/communities/{community_id}/outstanding` - Get community outstanding payments (authenticated, admin and superadmin)

Retrieves outstanding payment information for all players in a community, with pagination support. Each player's outstanding items and totals are included.

**Path Parameters:**

- `tournament_id` (R): Tournament UUID
- `community_id` (R): Community UUID

**Query Parameters:**

- `page` (O, default: 1): Page number for pagination
- `page_size` (O, default: 20, max: 100): Number of items per page

**Response:** `CommunityOutstandingResponse`

---

### `GET /tournaments/{tournament_id}/billing/communities/{community_id}/receipts` - Get community payment receipts (authenticated, admin and superadmin)

Retrieves payment receipt information for all players in a community, with pagination support. Shows all payment transactions made by community members.

**Path Parameters:**

- `tournament_id` (R): Tournament UUID
- `community_id` (R): Community UUID

**Query Parameters:**

- `page` (O, default: 1): Page number for pagination
- `page_size` (O, default: 20, max: 100): Number of items per page

**Response:** `CommunityReceiptsResponse`

---

### `GET /tournaments/{tournament_id}/billing/communities/{community_id}/summary` - Get community billing summary (authenticated, admin and superadmin)

Provides a comprehensive billing summary for an entire community, including total registration fees, shuttle deposits, and overall financial status across all players.

**Path Parameters:**

- `tournament_id` (R): Tournament UUID
- `community_id` (R): Community UUID

**Response:** `CommunityBillingSummaryResponse`

---

## Health Check

### `GET /` - API root message (public)

**Response:**

```json
{
  "message": "Badminton Tournament API"
}
```
