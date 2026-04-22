# AI Frontend Development Rules

This document defines the **architecture, folder structure, and coding rules** for the frontend application.

These rules must be followed when generating or modifying code.

The goal is:

- consistent architecture
- predictable structure
- scalable frontend development
- maintainable codebase

---

# Technology Stack

The frontend must use the following technologies:

- Next.js (App Router)
- TanStack Query
- TanStack Table
- Axios
- TailwindCSS
- shadcn/ui
- Zod

Do not introduce additional frameworks or libraries unless explicitly approved.

---

# Project Folder Structure

All code must follow this structure.

```
app/                          # Next.js App Router
  (public)/                   # public route group (no auth required)
    page.tsx                  # landing page /
    login/
      page.tsx                # /login
    register/
      page.tsx                # /register
    forgot-password/
      page.tsx                # /forgot-password
    layout.tsx                # public layout

  (private)/                  # protected route group (auth required)
    layout.tsx                # private layout (auth guard + shell)
    dashboard/
      page.tsx                # /dashboard
    users/
      page.tsx                # /users
    settings/
      page.tsx                # /settings
    profile/
      page.tsx                # /profile

  layout.tsx                  # root layout (providers)
  globals.css

middleware.ts                 # authentication guard

components/                   # reusable UI components
  layouts/                    # layout components
    public-layout.tsx
    private-layout.tsx
  shared/                     # shared components across pages
  ui/                         # shadcn components if customized

api/                          # API layer
  http.ts                     # axios facade
  *.api.ts                    # domain API modules

hooks/                        # TanStack Query hooks
  queryKeys.ts                # centralized query keys
  use-*.ts                    # hooks per domain

lib/
  utils/                      # helper utilities

types/                        # Zod schemas and inferred TypeScript types
  auth.types.ts
  *.types.ts
```

---

# Routing (Next.js App Router)

All routing must use the **Next.js App Router**.

Route files must live inside the `app/` directory following the Next.js file-system routing convention.

Each route is defined by a `page.tsx` file inside the corresponding folder.

Route groups (`(public)`, `(private)`) are used to organize routes without affecting the URL path.

Route files must not contain business logic.

Page components must be kept minimal — they compose components and invoke hooks.

---

# Public and Private Pages

The system must support:

- **Public pages**
- **Private pages (authenticated)**

## Public Pages

Public pages are accessible without authentication.

Examples:

- landing page
- login
- register
- forgot password

Location:

```
app/(public)/
```

Example:

```
app/(public)/login/page.tsx
```

---

## Private Pages

Private pages require authentication.

Examples:

- dashboard
- users
- settings
- profile

Location:

```
app/(private)/
```

Example:

```
app/(private)/dashboard/page.tsx
```

---

# Authentication Guard

Authentication is enforced using **Next.js Middleware**.

File:

```
middleware.ts
```

Responsibilities:

- check for a valid session token on every request
- redirect unauthenticated users to `/login`
- protect all routes under `(private)` route group

If a user is not authenticated:

```
redirect -> /login
```

Authentication logic must not be implemented inside page components.

Authentication state must come from:

```
lib/utils/auth.ts
```

or a global auth provider.

Pages should only **consume authentication state**, not implement it.

---

# Layout Structure

Next.js layouts are defined using `layout.tsx` files within the `app/` directory.

The root layout wraps all pages and provides global providers:

```
app/layout.tsx
```

Route group layouts handle group-specific shells:

```
app/(public)/layout.tsx     # public layout (minimal navigation, landing header)
app/(private)/layout.tsx    # private layout (sidebar, top nav, user menu, auth check)
```

Reusable layout components should be placed in:

```
components/layouts/
```

Example:

```
components/layouts/public-layout.tsx
components/layouts/private-layout.tsx
```

Public layout may include:

- minimal navigation
- landing header

Private layout may include:

- sidebar
- top navigation
- user menu

---

# API Layer

All HTTP requests must be placed inside:

```
api/
```

Direct HTTP calls inside components or pages are forbidden.

Axios must be wrapped using a **facade pattern**.

---

## Axios Facade

File:

```
api/http.ts
```

Responsibilities:

- create Axios instance
- configure baseURL
- attach authentication headers
- configure interceptors
- normalize errors

Example structure:

```
api/
  http.ts
  users.api.ts
  loans.api.ts
  auth.api.ts
```

Domain API files must contain only domain functions.

Rules:

- return clean data objects
- do not return AxiosResponse
- type all responses using types from `types/`

---

# Hooks Layer (TanStack Query)

All server state must be handled using **TanStack Query**.

Every API call must have a corresponding hook.

Hooks must be placed inside:

```
hooks/
```

---

## Query Keys

Query keys must be centralized.

Location:

```
hooks/queryKeys.ts
```

Avoid inline query keys.

---

## Hook Naming Convention

Queries:

```
useUsersQuery
useUserQuery
```

Mutations:

```
useCreateUserMutation
useUpdateUserMutation
useDeleteUserMutation
```

---

# Pages

Pages represent route views (`page.tsx` files inside `app/`).

Pages should:

- compose components
- use hooks for data fetching
- manage UI state

Pages must not:

- call axios directly
- contain fetch logic
- contain reusable UI components

Reusable UI must go to `components`.

---

# Components

The `components` folder contains UI components.

Components should be:

- reusable
- mostly presentation focused
- lightweight

Example structure:

```
components/
  users/
    users-table.tsx
    users-form.tsx
```

Shared components should go to:

```
components/shared/
```

---

# Tables

All tables must use **TanStack Table**.

Column definitions should live close to the table component.

Example:

```
components/users/users-table-columns.ts
```

---

# Styling

UI must use:

- TailwindCSS
- shadcn/ui

Do not introduce other UI frameworks.

Prefer Tailwind utilities over CSS files.

---

# Utilities

Helper functions must be placed inside:

```
lib/utils/
```

Examples:

- formatters
- validators
- date helpers
- small utility functions

---

# Types (Zod)

All types must be defined using **Zod schemas**.

Type files must be placed inside:

```
types/
```

---

## File Naming

One file per domain:

```
types/
  auth.types.ts
  user.types.ts
  loan.types.ts
```

---

## Schema and Type Pattern

Each file must export:

1. A Zod schema
2. A TypeScript type inferred from the schema

```ts
import { z } from "zod";

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(["admin", "user"]),
  createdAt: z.string().datetime(),
});

export type User = z.infer<typeof UserSchema>;
```

---

## Rules

- Do not write manual TypeScript interfaces for API response shapes — use Zod schemas and infer types from them
- Validate API responses using Zod schemas at the API layer
- Schemas must be the single source of truth for both validation and types
- Avoid duplicating type definitions — always import from `types/`

---

# Typescript Rules

- avoid `any`
- all API responses must be typed
- define clear input/output types
- prefer explicit typing

---

# Naming Conventions

Components:

```
PascalCase.tsx
```

Hooks:

```
useSomething.ts
```

API files:

```
domain.api.ts
```

Utilities:

```
helper-name.ts
```

---

# Forbidden Practices

The following practices are not allowed:

- direct axios usage outside `api`
- direct API calls in pages/components
- mixing API logic with UI
- adding libraries without approval
- using `fetch` instead of Axios
- inconsistent folder structures
- writing manual TypeScript interfaces instead of Zod schemas for API shapes
- placing types outside `types/`
- using the Next.js Pages Router (`pages/` directory) — use App Router only

---

# Feature Implementation Flow

When implementing a feature, follow this process.

1. Define Zod schemas and types

```
types/<domain>.types.ts
```

2. Create API functions

```
api/<domain>.api.ts
```

3. Create query hooks

```
hooks/use-<domain>.ts
```

4. Create page

```
app/(public)/<route>/page.tsx
or
app/(private)/<route>/page.tsx
```

5. Create UI components

```
components/<feature>/
```

6. Add helpers if necessary

```
lib/utils/
```

---

# Example Navigation

Public pages:

```
/
/login
/register
/forgot-password
```

Private pages:

```
/dashboard
/users
/settings
/profile
```

If an unauthenticated user attempts to access a private page:

```
redirect -> /login
```

---

# Goal

These rules ensure:

- scalable architecture
- clean separation of concerns
- predictable project structure
- easier collaboration between developers and AI
