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

#### Create barrel export

// turbo
Create `src/features/{module}/index.ts`:

```typescript
export * from "./{Module}Page";
export * from "./{Module}Form";
export * from "./Create{Module}";
export * from "./Update{Module}";
export * from "./Delete{Module}";
export * from "./Detail{Module}";
export * from "./type";
```

### 4. Generate Route File

// turbo
Create `src/routes/_authenticated/{module}.tsx`:

```typescript
import { createFileRoute } from '@tanstack/react-router';
import { {Module}Page } from '@/features/{module}';

export const Route = createFileRoute('/_authenticated/{module}/')({
  component: {Module}Page,
});
```

**Note**: Routes created under `_authenticated/` automatically inherit authentication protection from the parent layout's `beforeLoad` hook, which checks for auth tokens and redirects unauthenticated users to `/login`.

### 5. Update Sidebar Navigation

// turbo
Add the new module to the sidebar navigation in `src/components/layout/DashboardLayout.tsx`:

```typescript
// Add to navigationItems array (before "Settings" if applicable):
{
  to: "/{module}",
  label: "{Module}s",
  icon: <Icon icon="lucide:[appropriate-icon]" className="w-5 h-5" />,
},
```

**Common icon mappings:**

- Users: `lucide:users`
- Players: `lucide:users`
- Communities: `lucide:building`
- Courts: `lucide:grid-3x3`
- Matches: `lucide:swords`
- Reports: `lucide:bar-chart-3`
- Settings: `lucide:settings-2`

### 6. Commit Each Step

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

git add src/features/{module}/type.ts src/features/{module}/index.ts
git commit -m "feat: complete {module} CRUD functionality"
```

## Field Type Mapping

The workflow automatically maps TypeScript types to form components:

- `string`: Input component
- `number`: InputNumber component
- `Date | string` (containing 'at', 'date', 'time'): DatePicker component
- `enum` or union types: Select component with auto-generated options
- `boolean`: Toggle/Switch component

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
✅ **Sidebar navigation** - Automatic addition to navigation menu  
✅ **Authentication protection** - Automatic auth via `_authenticated` route layout

## File Structure Generated

```
src/features/{module}/
├── {Module}Page.tsx      # List page with table
├── {Module}Form.tsx      # Shared form component
├── Create{Module}.tsx    # Create modal
├── Update{Module}.tsx    # Update modal
├── Delete{Module}.tsx    # Delete confirmation
├── Detail{Module}.tsx    # Detail view
├── type.ts              # Local types
└── index.ts             # Barrel export

src/routes/_authenticated/
└── {module}.tsx         # Route definition
```

## Troubleshooting

- If service hooks don't exist, the workflow will warn you but continue
- Missing types will cause errors - ensure interface exists first
- Route conflicts will be detected before generation
