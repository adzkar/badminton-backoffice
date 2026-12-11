# Select/MultipleSelect Infinite Scroll & Server-Side Search

## Overview

The `Select` and `MultipleSelect` components support infinite scroll and server-side search for handling large datasets efficiently. This prevents loading all data at once and improves performance.

## When to Use

Use infinite scroll + server-side search when:

- Dataset has 50+ items
- Data comes from API with pagination support
- Search needs to query the server (not just filter locally)

## Component Props

### Infinite Scroll Props

| Prop            | Type         | Description                          |
| --------------- | ------------ | ------------------------------------ |
| `onLoadMore`    | `() => void` | Callback when user scrolls to bottom |
| `hasMore`       | `boolean`    | Whether there are more items to load |
| `isLoadingMore` | `boolean`    | Loading state for next page          |

### Search Props

| Prop           | Type                      | Description                        |
| -------------- | ------------------------- | ---------------------------------- |
| `isSearchable` | `boolean`                 | Enable search input                |
| `onSearch`     | `(value: string) => void` | Callback when search query changes |

## Implementation Pattern

### 1. Service Hook with Pagination

Domain infinite hooks delegate page accumulation to `useInfiniteList` (`src/services/useInfiniteList.ts`). Pass a base query key containing every scope, filter and page-size input **except `page`**. The helper adds an infinite-list discriminator and supplies the current page through TanStack Query's `pageParam`, so changing a tournament, parent id, search or visibility filter starts a fresh first-page list instead of mixing rows.

The snippet below is illustrative pseudo-code using a hypothetical users infinite hook; copy the shape, not the names. For a concrete implementation, see `src/services/players/usePlayersInfinite.ts`.

```typescript
// src/services/users/useUsersInfinite.ts
import { useInfiniteList } from "../useInfiniteList";
import { queryKeys } from "./queryKeys";

export function useUsersInfinite(options: UseUsersInfiniteOptions) {
  const { search = "", includeDeleted = false, limit = 20 } = options;

  const query = useInfiniteList<User>({
    queryKey: queryKeys.getUsers({
      page_size: limit,
      search,
      include_deleted: includeDeleted,
    }),
    fetchPage: (page) =>
      getUsers({
        page,
        page_size: limit,
        search,
        include_deleted: includeDeleted,
      }),
    limit,
  });

  return {
    users: query.items,
    isLoading: query.isLoading,
    isLoadingMore: query.isLoadingMore,
    hasMore: query.hasMore,
    loadMore: query.loadMore,
  };
}
```

### 2. Component Usage with useDebounce

```typescript
import { useState, useCallback, useEffect } from "react";
import { Select } from "@/components/input/Select";
import { MultipleSelect } from "@/components/input/MultipleSelect";
import { useDebounce } from "@/hooks/useDebounce";
import { useUsersInfinite } from "@/services/users/useUsersInfinite";

function UserSelect() {
  const [selectedUser, setSelectedUser] = useState<string>();
  const [searchQuery, setSearchQuery] = useState("");

  // Debounce search to prevent excessive API calls
  const debouncedSearch = useDebounce(searchQuery, 300);

  const { users, isLoading, isLoadingMore, hasMore, loadMore } = useUsersInfinite({
    search: debouncedSearch,
    limit: 20,
  });

  // Map to SelectOption format
  const options = users.map((user) => ({
    label: user.name,
    value: user.id,
  }));

  return (
    <Select
      name="user"
      label="Select User"
      value={selectedUser}
      onChange={setSelectedUser}
      options={options}
      isSearchable
      onSearch={setSearchQuery}
      isLoading={isLoading}
      // Infinite scroll props
      onLoadMore={loadMore}
      hasMore={hasMore}
      isLoadingMore={isLoadingMore}
    />
  );
}

function UserMultiSelect() {
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const debouncedSearch = useDebounce(searchQuery, 300);

  const { users, isLoading, isLoadingMore, hasMore, loadMore } = useUsersInfinite({
    search: debouncedSearch,
    limit: 20,
  });

  const options = users.map((user) => ({
    label: user.name,
    value: user.id,
  }));

  return (
    <MultipleSelect
      name="users"
      label="Select Users"
      value={selectedUsers}
      onChange={setSelectedUsers}
      options={options}
      isSearchable
      onSearch={setSearchQuery}
      isLoading={isLoading}
      // Infinite scroll props
      onLoadMore={loadMore}
      hasMore={hasMore}
      isLoadingMore={isLoadingMore}
    />
  );
}
```

### 3. Form Integration

```typescript
import { useForm } from "@tanstack/react-form";

function UserForm() {
  const form = useForm({
    defaultValues: {
      userId: "",
      managerIds: [] as string[],
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      {/* Single Select */}
      <form.Field name="userId">
        {(field) => (
          <UserSelectField
            value={field.state.value}
            onChange={(value) => field.handleChange(value)}
          />
        )}
      </form.Field>

      {/* Multiple Select */}
      <form.Field name="managerIds">
        {(field) => (
          <UserMultiSelectField
            value={field.state.value}
            onChange={(value) => field.handleChange(value)}
          />
        )}
      </form.Field>
    </form>
  );
}
```

## Key Implementation Details

### Debounce Pattern

Always use `useDebounce` for search to prevent API spam:

```typescript
const debouncedSearch = useDebounce(searchQuery, 300);
```

### Data Accumulation and Scope Reset

Do not reimplement page state, accumulation arrays or reset effects in domain hooks. `useInfiniteList` uses `useInfiniteQuery`: the query key determines the scope/filter, and each key accumulates only its own pages. When the key changes, the new key starts empty at page 1; rows from the previous tournament, parent, search or visibility filter cannot linger or append. The helper flattens `query.data.pages` into `items`.

### Loading States

Use the states returned by the domain hook:

```typescript
isLoading={isLoading}         // Initial page
isLoadingMore={isLoadingMore} // Subsequent pages
```

## Backend API Contract

The API should support these query parameters:

```
GET /api/users?search=john&page=1&limit=20
```

Response format:

```json
{
  "items": [...],
  "total": 100,
  "page": 1,
  "limit": 20
}
```

## Performance Considerations

1. **Debounce delay**: 300ms is recommended (balances responsiveness vs API calls)
2. **Page size**: 20-50 items per page is optimal
3. **Search min length**: Consider requiring 2+ characters before searching
4. **AbortController**: Cancel in-flight requests when search changes

## Common Pitfalls

### ❌ Don't: Local filtering with large datasets

```typescript
// Wrong - filters already-fetched data
const filtered = options.filter((o) =>
  o.label.toLowerCase().includes(searchQuery.toLowerCase()),
);
```

### ✅ Do: Server-side search

```typescript
// Correct - sends search to API
const debouncedSearch = useDebounce(searchQuery, 300);
const { data } = useQuery({
  queryKey: ["users", debouncedSearch],
  queryFn: () => fetchUsers({ search: debouncedSearch }),
});
```

### ❌ Don't: Load all data at once

```typescript
// Wrong - no pagination
const { data } = useQuery({
  queryKey: ["users"],
  queryFn: () => fetchAllUsers(), // 1000+ items
});
```

### ✅ Do: Infinite scroll with pagination

```typescript
// Correct - paginated loading through the shared helper
const query = useInfiniteList({
  queryKey,
  fetchPage: (page) => fetchUsers({ page, page_size: limit, search }),
  limit,
});
```

## Related Files

- `src/components/input/Select.tsx` - Single select with infinite scroll
- `src/components/input/MultipleSelect.tsx` - Multi select with infinite scroll
- `src/components/input/types.tsx` - Component prop types
- `src/hooks/useDebounce.ts` - Search debounce utility
- `src/services/useInfiniteList.ts` - Shared infinite-query accumulation helper

## See Also

- [Component Structure](./COMPONENT_STRUCTURE.md)
- [Service Layer](./SERVICE_LAYER.md)
- [CRUD Generator Workflow](../.windsurf/workflows/crud-generator.md)
