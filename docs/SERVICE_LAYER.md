# Service Layer Architecture

This document defines the folder structure, naming conventions, and patterns for API services in this project.

---

## 1. Folder Structure

Services are organized by domain under `src/services/`:

```
src/services/
├── utils.ts              # Shared utilities (handleResponse, getAuthHeaders)
├── useInfiniteList.ts    # Shared infinite-scroll page accumulation
├── errorHandler.ts       # Error handling (ApiError, parseErrorMessage)
├── urlBuilder.ts         # URL builder with toUrls()
├── endpoints.ts          # All endpoint definitions
├── auth/
│   ├── queryKeys.ts      # Query key definitions
│   ├── useLogin.ts       # Login mutation hook
│   ├── useLogout.ts      # Logout mutation hook
│   ├── useGetProfile.ts  # Profile query hook
│   ├── useAuth.ts        # Composite auth hook
│   └── index.ts          # Barrel exports
├── users/
│   ├── queryKeys.ts
│   ├── useGetUsers.ts    # List users query
│   ├── useGetUser.ts     # Get single user query
│   ├── useCreateUser.ts  # Create user mutation
│   ├── useUpdateUser.ts  # Update user mutation
│   ├── useDeleteUser.ts  # Delete user mutation
│   ├── useRestoreUser.ts # Restore user mutation
│   └── index.ts
└── tournaments/
    ├── queryKeys.ts
    ├── useGetTournaments.ts
    ├── useGetTournament.ts
    ├── useCreateTournament.ts
    ├── useUpdateTournament.ts
    ├── useDeleteTournament.ts
    ├── useRestoreTournament.ts
    └── index.ts
```

---

## 2. Naming Conventions

### Hooks

| Type     | Convention              | Example                           |
| -------- | ----------------------- | --------------------------------- |
| List/Get | `useGet{Resource}`      | `useGetUsers`, `useGetTournament` |
| Create   | `useCreate{Resource}`   | `useCreateUser`                   |
| Update   | `useUpdate{Resource}`   | `useUpdateTournament`             |
| Delete   | `useDelete{Resource}`   | `useDeleteUser`                   |
| Restore  | `useRestore{Resource}`  | `useRestoreTournament`            |
| Other    | `use{Action}{Resource}` | `useLogin`, `useLogout`          |

### Files

- One hook per file
- File name matches hook name: `useGetUsers.ts` exports `useGetUsers`
- Query keys in `queryKeys.ts`
- Barrel exports in `index.ts`

---

## 3. Query Keys

Query keys are centralized in each domain's `queryKeys.ts`:

```typescript
// src/services/users/queryKeys.ts
import type { ListUsersQuery } from "@/types/users";

export const queryKeys = {
  getUsers: (query?: ListUsersQuery) => ["users", "list", query] as const,
  getUser: (id: string) => ["users", "detail", id] as const,
  createUser: () => ["users", "create"] as const,
  updateUser: (id: string) => ["users", "update", id] as const,
  deleteUser: () => ["users", "delete"] as const,
  restoreUser: () => ["users", "restore"] as const,
};
```

Used in hooks:

```typescript
import { queryKeys } from "./queryKeys";

export const useGetUsers = (query?: ListUsersQuery) => {
  return useQuery({
    queryKey: queryKeys.getUsers(query),
    queryFn: () => getUsers(query),
  });
};
```

---

## 4. Shared Utilities

### `src/services/utils.ts`

```typescript
import { storage, StorageKey } from "@/utils/storage";
import { ApiError, parseErrorMessage } from "./errorHandler";

export async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(message, response.status);
  }
  return response.json();
}

export function getAuthHeaders(): Record<string, string> {
  const token = storage.get(StorageKey.AuthToken);
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}
```

Used in all service hooks:

```typescript
import { getAuthHeaders, handleResponse } from "../utils";
```

---

## 5. Hook Structure

Each hook file contains:

1. API function (async function that does the fetch)
2. React Query hook (exports the `useQuery` or `useMutation`)

Example:

```typescript
// src/services/users/useGetUser.ts
import { useQuery } from "@tanstack/react-query";
import { userEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { User } from "@/types/users";

// 1. API function
async function getUser(id: string): Promise<User> {
  const response = await fetch(userEndpoints.getById(id), {
    headers: getAuthHeaders(),
  });
  return handleResponse<User>(response);
}

// 2. React Query hook
export const useGetUser = (id: string) => {
  return useQuery({
    queryKey: queryKeys.getUser(id),
    queryFn: () => getUser(id),
    enabled: !!id,
  });
};
```

### Infinite-scroll list hooks

Use `useInfiniteList` for `useXInfinite` service hooks instead of reimplementing page state, accumulation arrays or reset effects. Its base query key must contain every scope, filter and page-size input except `page`; see `docs/select-infinite-scroll.md` for the canonical pattern.

---

## 6. Mutation Hooks (Service Layer)

Mutations in the service layer should be clean and not include cache invalidation logic. The service layer only handles the API call:

```typescript
// src/services/users/useCreateUser.ts
import { useMutation } from "@tanstack/react-query";
import { userEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { User, CreateUserRequest } from "@/types/users";

async function createUser(data: CreateUserRequest): Promise<User> {
  const response = await fetch(userEndpoints.create(), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse<User>(response);
}

export const useCreateUser = () => {
  return useMutation({
    mutationFn: createUser,
  });
};
```

### Cache Invalidation at Component/Feature Layer

Cache invalidation should happen in the component or feature layer where the mutation is used. This makes it easier to trace and understand when/why queries are invalidated:

```typescript
// src/features/users/CreateUserForm.tsx
import { useQueryClient } from "@tanstack/react-query";
import { useCreateUser } from "@/services/users";
import { queryKeys } from "@/services/users/queryKeys";

export const CreateUserForm = () => {
  const queryClient = useQueryClient();
  const createUser = useCreateUser();

  const handleSubmit = async (data: CreateUserRequest) => {
    await createUser.mutateAsync(data);
    // Invalidate queries after successful mutation
    queryClient.invalidateQueries({ queryKey: queryKeys.getUsers() });
  };

  return <form onSubmit={handleSubmit}>...</form>;
};
```

---

## 7. Types Organization

Types are organized by domain in `src/types/`:

```
src/types/
├── common.ts             # ListResponse, DetailResponse, ApiErrorResponse
├── auth.ts               # AuthResponse, LoginCredentials, User
├── users.ts              # User, CreateUserRequest, UpdateUserRequest, ListUsersQuery
├── tournaments.ts        # Tournament, CreateTournamentRequest, etc.
└── ...                   # Other domains
```

Generic types in `common.ts`:

```typescript
export interface ListResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface DetailResponse<T> {
  data: T;
}
```

---

## 8. Endpoints Organization

All endpoints are defined in `src/services/endpoints.ts` using `toUrls()`:

```typescript
import { toUrls } from "./urlBuilder";

export const userEndpoints = toUrls({
  list: "/users",
  create: "/users",
  getById: (id: string) => `/users/${id}`,
  update: (id: string) => `/users/${id}`,
  delete: (id: string) => `/users/${id}`,
  restore: (id: string) => `/users/${id}/restore`,
});

// Nested endpoints for tournament-scoped resources
export const playerEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/players`,
  create: (tournamentId: string) => `/tournaments/${tournamentId}/players`,
  getById: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/players/${id}`,
  // ...
});
```

---

## 9. Rules

1. **One hook per file** — Each file exports exactly one hook
2. **Centralized query keys** — All query keys in `queryKeys.ts`
3. **Use shared utilities** — Always import `handleResponse` and `getAuthHeaders` from `../utils`
4. **Invalidate on mutations** — Mutations must invalidate related queries
5. **Named exports only** — Never use default exports
6. **Types in separate files** — Domain types live in `src/types/{domain}.ts`
7. **Barrel exports** — Each domain folder has `index.ts` that re-exports everything
