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

```typescript
// src/services/users/useUsers.ts
import { useQuery } from "@tanstack/react-query";
import { useState, useCallback } from "react";
import { apiClient } from "@/lib/apiClient";
import type { User } from "@/types/users/type";

interface UseUsersOptions {
  search?: string;
  limit?: number;
}

export function useUsers(options: UseUsersOptions = {}) {
  const { search = "", limit = 20 } = options;
  const [page, setPage] = useState(1);

  // Reset page when search changes
  useEffect(() => {
    setPage(1);
  }, [search]);

  const query = useQuery({
    queryKey: ["users", { search, page, limit }],
    queryFn: async () => {
      const response = await apiClient.get("/users", {
        params: { search, page, limit },
      });
      return {
        users: response.data.items,
        total: response.data.total,
        hasMore: response.data.items.length === limit,
      };
    },
  });

  // Accumulate data for infinite scroll
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    if (query.data) {
      if (page === 1) {
        setAllUsers(query.data.users);
      } else {
        setAllUsers((prev) => [...prev, ...query.data.users]);
      }
    }
  }, [query.data, page]);

  const loadMore = useCallback(() => {
    if (!query.isFetching && query.data?.hasMore) {
      setPage((p) => p + 1);
    }
  }, [query.isFetching, query.data?.hasMore]);

  return {
    users: allUsers,
    isLoading: query.isLoading && page === 1,
    isLoadingMore: query.isFetching && page > 1,
    hasMore: query.data?.hasMore ?? false,
    loadMore,
  };
}
```

### 2. Component Usage with useDebounce

```typescript
import { useState, useCallback, useEffect } from "react";
import { Select } from "@/components/input/Select";
import { MultipleSelect } from "@/components/input/MultipleSelect";
import { useDebounce } from "@/hooks/useDebounce";
import { useUsers } from "@/services/users/useUsers";

function UserSelect() {
  const [selectedUser, setSelectedUser] = useState<string>();
  const [searchQuery, setSearchQuery] = useState("");

  // Debounce search to prevent excessive API calls
  const debouncedSearch = useDebounce(searchQuery, 300);

  const { users, isLoading, isLoadingMore, hasMore, loadMore } = useUsers({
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

  const { users, isLoading, isLoadingMore, hasMore, loadMore } = useUsers({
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

### Data Accumulation

Accumulate fetched data across pages:

```typescript
useEffect(() => {
  if (query.data) {
    if (page === 1) {
      setAllItems(query.data.items); // Reset on new search
    } else {
      setAllItems((prev) => [...prev, ...query.data.items]); // Append
    }
  }
}, [query.data, page]);
```

### Page Reset on Search

Reset to page 1 when search query changes:

```typescript
useEffect(() => {
  setPage(1);
}, [search]);
```

### Loading States

Distinguish between initial load and loading more:

```typescript
isLoading={isLoading && page === 1}      // Initial
isLoadingMore={isFetching && page > 1}   // Subsequent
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
// Correct - paginated loading
const [page, setPage] = useState(1);
const { data, fetchNextPage } = useInfiniteQuery({...});
```

## Related Files

- `src/components/input/Select.tsx` - Single select with infinite scroll
- `src/components/input/MultipleSelect.tsx` - Multi select with infinite scroll
- `src/components/input/types.tsx` - Component prop types
- `src/hooks/useDebounce.ts` - Search debounce utility

## See Also

- [Component Structure](./COMPONENT_STRUCTURE.md)
- [Service Layer](./SERVICE_LAYER.md)
- [CRUD Generator Workflow](../.windsurf/workflows/crud-generator.md)
