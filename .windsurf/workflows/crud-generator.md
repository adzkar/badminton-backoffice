---
description: Generate complete CRUD module following Tournaments pattern
---

# CRUD Generator Workflow

## Usage

Run with: `/crud-generator <ModuleName> <EntityInterfaceName>`

**Example**: `/crud-generator Players Player`

## Prerequisites

- Entity interface must exist in `src/types/{module}.ts`
- Service hooks should exist in `src/services/{module}/`
- Follows PascalCase naming convention

## Steps

### 1. Pre-generation Checks

// turbo
Verify the module setup:

```bash
# Check if types exist
ls src/types/{module}.ts

# Check if services exist
ls src/services/{module}/index.ts

# Check if route already exists
ls src/routes/_authenticated/{module}.tsx
```

### 2. Branch Creation

// turbo
Create and switch to feature branch:

```bash
git checkout -b feature/{module}-crud
```

### 3. Generate Feature Components

#### Create feature directory

// turbo

```bash
mkdir -p src/features/{module}
```

#### Generate {Module}Form.tsx

// turbo
Create shared form component with automatic field type inference:

- Parse entity interface properties
- Map types to form components (string→Input, number→InputNumber, date→DatePicker, enum→Select)
- Add validation rules
- Follow TanStack Form patterns

**CRITICAL — Form submission pattern**: Always inline the submit handler. Never create a named `handleSubmit` wrapper and never use `React.FormEvent<HTMLFormElement>` (deprecated):

```typescript
// ✅ Correct
<form onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }}>

// ❌ Wrong
const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  form.handleSubmit();
};
<form onSubmit={handleSubmit}>
```

#### Generate {Module}Page.tsx

// turbo
Create list page with:

- Auto-generated table columns from entity properties
- Search functionality with useDebounce
- Pagination support
- CRUD action buttons
- Modal triggers for Create/Update/Delete/Detail

#### Generate CRUD Modals

// turbo
Create modal components:

- `Create{Module}.tsx` - Creation modal
- `Update{Module}.tsx` - Update modal with data fetching
- `Delete{Module}.tsx` - Confirmation dialog
- `Detail{Module}.tsx` - Read-only detail view

#### Generate type definitions

// turbo
Create `src/features/{module}/type.ts` with:

- Local type definitions
- Status configurations if enum detected
- Column definitions for table

### 4. Generate Route File

// turbo
Create `src/routes/_authenticated/{module}.tsx`:

```typescript
import { createFileRoute } from '@tanstack/react-router';
import { lazy, Suspense } from 'react';
import { LoadingAnimation } from '@/components/loadingAnimation/LoadingDots';

const {Module}Page = lazy(() =>
  import('@/features/{module}/{Module}Page').then((module) => ({ default: module.{Module}Page })),
);

export const Route = createFileRoute('/_authenticated/{module}/')({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <{Module}Page />
    </Suspense>
  ),
});
```

**Important**: Note the trailing slash `/` in the route path - this is required for proper TanStack Router file-based routing.

**Lazy Loading + Suspense**: Always use `lazy()` with `Suspense` boundaries for route components to:

- Improve initial load performance with separate code chunks
- Show loading states while components are being fetched
- Provide better UX during navigation

**Note**: Routes created under `_authenticated/` automatically inherit authentication protection from the parent layout's `beforeLoad` hook, which checks for auth tokens and redirects unauthenticated users to `/login`.

### 5. Update Sidebar Navigation

// turbo
Add the new module to the sidebar navigation in `src/components/layout/DashboardLayout.tsx`:

```typescript
// Add to navigationItems array (before "Settings" if applicable):
// Ensure ROLES and Role are imported at the top of DashboardLayout.tsx:
// import { ROLES } from "@/constants/auth";
// import type { Role } from "@/types/auth";
{
  to: "/{module}",
  label: "{Module}s",
  icon: <Icon icon="lucide:[appropriate-icon]" className="w-5 h-5" />,
  roles: [ROLES.SUPERADMIN, ROLES.ADMIN], // adjust per RBAC: superadmin-only → [ROLES.SUPERADMIN]
},
```

**RBAC visibility rules** (per `docs/rbac_system.md`):

- `[ROLES.SUPERADMIN]` — user management, roles, superadmin-only actions
- `[ROLES.SUPERADMIN, ROLES.ADMIN]` — tournament-scoped resources (players, matches, courts, etc.)
- Omit `roles` field — visible to all authenticated users

Items without a matching role are automatically filtered out by `DashboardLayout` before being passed to `Sidebar`.

**Common icon mappings:**

- Users: `lucide:users`
- Players: `lucide:users`
- Communities: `lucide:building`
- Courts: `lucide:grid-3x3`
- Matches: `lucide:swords`
- Reports: `lucide:bar-chart-3`
- Settings: `lucide:settings-2`

### 6. Build Validation

// turbo
After generating each major component, validate the build:

```bash
# Check TypeScript compilation
npm run build

# If build fails, fix errors before proceeding
# Common issues to check:
# - Import paths (use @/components/input/ for all input components)
# - Validation rules (use "invalidEmail", "minLength" - not "email", "minLength:6")
# - Type imports (import both CreateUserRequest and UpdateUserRequest)
# - Table column requirements (fnDataIndex required if no render)
# - Array fields (use MultipleSelect for string[]/number[])
```

### 7. Commit Each Step

// turbo
Make meaningful commits following conventional commits:

```bash
git add .
git commit -m "feat: add {module} types and interfaces"

git add src/features/{module}/{Module}Form.tsx
git commit -m "feat: implement {module} form component"

git add src/features/{module}/{Module}Page.tsx
git commit -m "feat: create {module} list page with search/pagination"

git add src/features/{module}/Create{Module}.tsx src/features/{module}/Update{Module}.tsx src/features/{module}/Delete{Module}.tsx src/features/{module}/Detail{Module}.tsx
git commit -m "feat: add {module} CRUD modals"

git add src/routes/_authenticated/{module}.tsx
git commit -m "feat: add {module} route configuration"

git add src/components/layout/DashboardLayout.tsx
git commit -m "feat: add {module} to sidebar navigation"

git add src/features/{module}/type.ts
git commit -m "feat: complete {module} CRUD functionality"
```

## Field Type Mapping

The workflow automatically maps TypeScript types to form components:

- `string`: Input component
- `number`: InputNumber component
- `Date | string` (containing 'at', 'date', 'time'): DatePicker component
- `enum` or union types: Select component with auto-generated options
- `boolean`: Toggle/Switch component
- `string[]` or `number[]`: MultipleSelect component (for array fields)

## Display Type Mapping

The workflow maps field types to display components in tables:

- Status/enum fields: Use Chip component with status config and proper color props
- Role/array fields: Use colored Chip components with constants-based role mapping
- Array fields: Show count with length display
- Date fields: Formatted with `formatDate`
- Currency fields: Formatted with `formatCurrency`
- Text fields: Direct display

**IMPORTANT**: Always use constants for roles/statuses and utils separation for display logic.

## Select/MultipleSelect with Large Datasets

**CRITICAL**: When a Select/MultipleSelect field has 50+ options or data comes from paginated API, use infinite scroll + server-side search.

### Detection Criteria:

- Field references a large dataset (users, products, etc.)
- API endpoint supports pagination (`page`, `limit` params)
- API endpoint supports search (`search` or `q` param)

### Implementation Pattern:

```typescript
// 1. Create service hook with pagination
// src/services/{module}/use{RelatedEntity}Options.ts

import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/useDebounce";

export function use{RelatedEntity}Options(searchQuery: string = "") {
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [page, setPage] = useState(1);
  const [allItems, setAllItems] = useState<{ label: string; value: string }[]>([]);

  // Reset page when search changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const query = useQuery({
    queryKey: ["{relatedEntity}", { search: debouncedSearch, page, limit: 20 }],
    queryFn: async () => {
      const response = await apiClient.get("/{relatedEndpoint}", {
        params: { search: debouncedSearch, page, limit: 20 },
      });
      return {
        items: response.data.items.map((item) => ({
          label: item.name,
          value: item.id,
        })),
        hasMore: response.data.items.length === 20,
      };
    },
  });

  // Accumulate data for infinite scroll
  useEffect(() => {
    if (query.data) {
      if (page === 1) {
        setAllItems(query.data.items);
      } else {
        setAllItems((prev) => [...prev, ...query.data.items]);
      }
    }
  }, [query.data, page]);

  const loadMore = useCallback(() => {
    if (!query.isFetching && query.data?.hasMore) {
      setPage((p) => p + 1);
    }
  }, [query.isFetching, query.data?.hasMore]);

  return {
    options: allItems,
    isLoading: query.isLoading && page === 1,
    isLoadingMore: query.isFetching && page > 1,
    hasMore: query.data?.hasMore ?? false,
    loadMore,
  };
}

// 2. Create field component wrapper
// src/features/{module}/components/{RelatedEntity}SelectField.tsx

import { useState } from "react";
import { Select } from "@/components/input/Select";
import { use{RelatedEntity}Options } from "@/services/{module}/use{RelatedEntity}Options";

interface {RelatedEntity}SelectFieldProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  name?: string;
}

export function {RelatedEntity}SelectField({
  value,
  onChange,
  label = "{RelatedEntity}",
  name = "{relatedEntity}",
}: {RelatedEntity}SelectFieldProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const { options, isLoading, isLoadingMore, hasMore, loadMore } =
    use{RelatedEntity}Options(searchQuery);

  return (
    <Select
      name={name}
      label={label}
      value={value}
      onChange={onChange}
      options={options}
      isSearchable
      onSearch={setSearchQuery}
      isLoading={isLoading}
      onLoadMore={loadMore}
      hasMore={hasMore}
      isLoadingMore={isLoadingMore}
    />
  );
}
```

### Form Field Usage:

```typescript
<form.Field name="{fieldName}">
  {(field) => (
    <{RelatedEntity}SelectField
      value={field.state.value}
      onChange={(value) => field.handleChange(value)}
      label="{FieldLabel}"
    />
  )}
</form.Field>
```

### MultipleSelect with Infinite Scroll:

For array fields (`string[]`), use the same pattern with `MultipleSelect`:

```typescript
import { MultipleSelect } from "@/components/input/MultipleSelect";

<form.Field name="{arrayFieldName}">
  {(field) => (
    <MultipleSelect
      name="{arrayFieldName}"
      label="{FieldLabel}"
      value={field.state.value}
      onChange={(value) => field.handleChange(value)}
      options={options}
      isSearchable
      onSearch={setSearchQuery}
      isLoading={isLoading}
      onLoadMore={loadMore}
      hasMore={hasMore}
      isLoadingMore={isLoadingMore}
    />
  )}
</form.Field>
```

### Key Points:

- **Always debounce** search queries using `useDebounce(searchQuery, 300)`
- **Accumulate data** across pages for infinite scroll experience
- **Reset page** to 1 when search query changes
- **Separate loading states**: `isLoading` for initial, `isLoadingMore` for subsequent
- Use `hasMore` from API response to determine if more data exists

See full documentation: [Select Infinite Scroll](../docs/select-infinite-scroll.md)

## Array Field Detection & Handling

**CRITICAL**: Array fields must use MultipleSelect component, not individual checkboxes.

### Detection Rules:

- Look for fields ending with `[]` in the interface (e.g., `tournament_ids: string[]`)
- Check if field type is `string[]` or `number[]`

### Implementation Pattern:

```typescript
// Import
import { MultipleSelect } from "@/components/input/MultipleSelect";

// Options preparation
const arrayOptions: { label: string; value: T }[] =
  relatedData?.data.items.map((item) => ({
    label: item.name,
    value: item.id,
  })) ?? [];

// Form field
<form.Field name="array_field">
  {(field) => (
    <MultipleSelect
      name="array_field"
      value={field.state.value}
      options={arrayOptions}
      onChange={(value) => field.handleChange(value)}
      label="Array Field Label"
      placeholder="Select items..."
      direction="row"
    />
  )}
</form.Field>
```

### Table Display for Arrays:

```typescript
// Use length for fnDataIndex, render for display
{
  label: "Array Field",
  fnDataIndex: (r) => r.array_field.length,
  render: (r) => (
    <span className="text-secondary">
      {r.array_field.length} item{r.array_field.length !== 1 ? 's' : ''}
    </span>
  ),
},
```

### Status/Enum Field Display with Chip:

**CRITICAL**: Use proper Chip `color` props, not custom CSS classes.

#### 1. Create Status Config (src/features/{module}/type.ts)

```typescript
export const STATUS_CONFIG: Record<
  StatusType,
  { label: string; color: "success" | "info" | "warning" | "error" | "neutral" }
> = {
  draft: { label: "Draft", color: "neutral" },
  active: { label: "Active", color: "success" },
  completed: { label: "Completed", color: "info" },
  cancelled: { label: "Cancelled", color: "error" },
};
```

#### 2. Import Chip Component

```typescript
import { Chip } from "@/components/chip/Chip";
```

#### 3. Use Chip with Color Props (Not className)

```typescript
{
  label: "Status",
  fnDataIndex: (r) => r.status,
  render: (r) => {
    const cfg = STATUS_CONFIG[r.status];
    return <Chip color={cfg.color}>{cfg.label}</Chip>; // Use color prop, not className
  },
},
```

#### 4. Use in Both Page and Detail Components

- **Page Component**: Table display with Chip color props
- **Detail Component**: Detail view with same Chip color props
- **Consistency**: Both use the same status config and color mapping

### Role/Array Field Display with Colored Chips:

**CRITICAL**: Always use constants for roles/statuses, never string literals.

#### 1. Create Constants (src/constants/{module}.ts)

```typescript
export const USER_ROLES = {
  VIEWER: "viewer",
  ADMIN: "admin",
  SUPER_ADMIN: "superadmin",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];
```

#### 2. Update Types (src/types/{module}/type.ts)

```typescript
import { UserRole } from "@/constants/user";

export interface User {
  id: string;
  name: string;
  email: string;
  roles: UserRole[]; // Use UserRole[] instead of string[]
  // ... other fields
}
```

#### 3. Create Utils (src/features/{module}/utils.ts)

```typescript
import type { ChipColorsType } from "@/components/chip/type";
import { USER_ROLES, UserRole } from "@/constants/user";

/**
 * Get color for role display in Chip components
 */
export const getRoleColor = (role: UserRole): ChipColorsType => {
  switch (role) {
    case USER_ROLES.SUPER_ADMIN:
      return "error";
    case USER_ROLES.ADMIN:
      return "warning";
    case USER_ROLES.VIEWER:
      return "success";
  }
};

/**
 * Format role string for display (proper case)
 */
export const formatRole = (role: UserRole): string => {
  switch (role) {
    case USER_ROLES.SUPER_ADMIN:
      return "Super Admin";
    case USER_ROLES.ADMIN:
      return "Admin";
    case USER_ROLES.VIEWER:
      return "Viewer";
  }
};
```

#### 4. Use in Components

```typescript
// Import utils
import { getRoleColor, formatRole } from "./utils";

// Use in table columns
{
  label: "Roles",
  fnDataIndex: (r) => r.roles.length,
  render: (r) => (
    <div className="flex gap-1 flex-wrap">
      {r.roles.map((role, index) => (
        <Chip key={index} color={getRoleColor(role)} size="sm">
          {formatRole(role)}
        </Chip>
      ))}
    </div>
  ),
},
```

#### 5. Use in Both Page and Detail Components

- **Page Component**: Import and use utils for table display
- **Detail Component**: Import and use same utils for detail view
- **Consistency**: Both use the same formatting and colors

## Component Import Guidelines

**CRITICAL**: Use correct import paths and props:

- **Checkbox**: `import { Checkbox } from "@/components/input/Checkbox"`
  - Props: `onChecked`, `checked`, `id` (NOT `onCheckedChange`)
- **MultipleSelect**: `import { MultipleSelect } from "@/components/input/MultipleSelect"`
  - Props: `value: T[]`, `onChange: (value: T[]) => void`, `options: SelectOption<T>[]`
  - **For large datasets (50+)**: Add `isSearchable`, `onSearch`, `onLoadMore`, `hasMore`, `isLoadingMore` props
- **Select**: `import { Select } from "@/components/input/Select"`
  - Props: `value: T`, `onChange: (value: T) => void`, `options: SelectOption<T>[]`
  - **For large datasets (50+)**: Add `isSearchable`, `onSearch`, `onLoadMore`, `hasMore`, `isLoadingMore` props
- **Chip**: `import { Chip } from "@/components/chip/Chip"`
  - Props: `color: "success" | "info" | "warning" | "error" | "neutral"`, `size: "sm" | "md" | "lg"`
  - **IMPORTANT**: Use `color` prop, NOT `className` for styling

### Large Dataset Handling

When Select/MultipleSelect has 50+ options:

1. Use `isSearchable` + `onSearch` for server-side search
2. Use `onLoadMore` + `hasMore` + `isLoadingMore` for infinite scroll
3. Create a service hook with pagination (see [Select Infinite Scroll](../docs/select-infinite-scroll.md))

## Validation Rules

**CRITICAL**: Use correct FormRules types:

- Email: `"invalidEmail"` (NOT `"email"`)
- Required: `"required"`
- Min Length: `"minLength"` (NOT `"minLength:6"`)
- Max Length: `"maxLength"`

## Type Safety Requirements

- Always import both `CreateUserRequest` and `UpdateUserRequest` for forms
- Table columns must have `fnDataIndex` if they don't have `render`
- Array fields in tables: use `fnDataIndex: (r) => r.array.length` + `render` for display
- Use type casting for complex table dataSource: `as (Type & { key: string })[]`
- **CRITICAL**: Use constants for roles/statuses, never string literals
- **Utils Separation**: Move helper functions to `utils.ts` files, not inline in components
- **Shared Utils**: Use same utils across Page and Detail components for consistency

## Generated Features

✅ **Search with debouncing** - Prevents multiple API calls  
✅ **Pagination support** - Automatic if query params include page/page_size  
✅ **Shared create/update form** - Single form component for both operations  
✅ **Detail view** - Read-only modal with formatted data  
✅ **Delete confirmation** - Safety dialog before deletion  
✅ **Type-safe form validation** - Automatic validation rules  
✅ **Cache invalidation** - Proper React Query cache management  
✅ **Error handling** - User-friendly error messages  
✅ **Loading states** - Proper loading indicators  
✅ **Responsive design** - Mobile-friendly layout  
✅ **Sidebar navigation** - Automatic addition to navigation menu with RBAC role visibility  
✅ **Authentication protection** - Automatic auth via `_authenticated` route layout  
✅ **Lazy loading + Suspense** - Route components are lazy-loaded with loading states

## File Structure Generated

```
src/features/{module}/
├── {Module}Page.tsx      # List page with table
├── {Module}Form.tsx      # Shared form component
├── Create{Module}.tsx    # Creation modal
├── Update{Module}.tsx    # Update modal
├── Delete{Module}.tsx    # Delete confirmation
├── Detail{Module}.tsx    # Detail view
└── type.ts              # Local types

src/routes/_authenticated/
└── {module}.tsx         # Route definition
```

**IMPORTANT**: No `index.ts` barrel file in feature folders per project rules. Import directly from component files.

## Troubleshooting

- If service hooks don't exist, the workflow will warn you but continue
- Missing types will cause errors - ensure interface exists first
- Route conflicts will be detected before generation
