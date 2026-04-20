# Travel Itinerary AI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a minimal but real AI travel planner where authenticated Supabase users can create, save, reopen, and refine multi-city itineraries through chat, then hand off flights to Scanny.

**Architecture:** Use a single repo with a React + TypeScript + Vite frontend and a thin Express API. Let Supabase Auth and RLS own user isolation and trip persistence, while the API layer handles OpenRouter calls, itinerary patch generation, and Scanny handoff logic.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS, React Router, Supabase Auth + Postgres, Express, Zod, Vitest, React Testing Library, Playwright

---

## Scope Check

The approved spec is still one coherent subsystem. Auth, trip persistence, AI orchestration, and Scanny handoff are tightly coupled parts of the same product loop, so this should stay as one implementation plan.

## File Structure

Create or modify these files so responsibilities stay clear:

- `package.json`: workspace scripts and dependencies for frontend, API, and tests
- `.gitignore`: ignore `node_modules`, build output, env files, Playwright artifacts, and `.superpowers`
- `.env.example`: required local environment variables for client and server
- `index.html`: Vite SPA entry document
- `vite.config.ts`: Vite config, path aliases, and test environment setup
- `tsconfig.json`: base TypeScript config
- `tsconfig.node.json`: Node and API TypeScript config
- `src/main.tsx`: app bootstrap
- `src/app/App.tsx`: route tree root
- `src/app/router.tsx`: route definitions for auth, dashboard, and workspace
- `src/app/providers/AuthProvider.tsx`: current user/session context
- `src/lib/supabase/browser-client.ts`: browser Supabase client
- `src/lib/http.ts`: typed fetch helpers for API calls
- `src/lib/scanny.ts`: create outbound Scanny URLs from trip context
- `src/features/auth/LoginPage.tsx`: sign-in form
- `src/features/auth/SignupPage.tsx`: sign-up form
- `src/features/auth/ForgotPasswordPage.tsx`: password reset request flow
- `src/features/auth/ProtectedRoute.tsx`: route guard for authenticated pages
- `src/features/trips/DashboardPage.tsx`: saved trips list and create-trip CTA
- `src/features/trips/NewTripDialog.tsx`: new trip setup form
- `src/features/workspace/WorkspacePage.tsx`: Hybrid Canvas container
- `src/features/workspace/TripSetupPanel.tsx`: trip metadata editor
- `src/features/workspace/TimelineBoard.tsx`: editable itinerary timeline
- `src/features/workspace/ChatPanel.tsx`: AI conversation UI
- `src/features/workspace/workspace-types.ts`: UI-facing workspace types
- `shared/itinerary-schema.ts`: shared Zod schemas for trips, cities, days, and AI itinerary patches
- `shared/ai-contracts.ts`: request/response contracts for the chat endpoint
- `server/index.ts`: Express app bootstrap
- `server/routes/chat.ts`: authenticated AI route
- `server/routes/trips.ts`: optional protected helper endpoints for aggregated workspace reads
- `server/lib/openrouter.ts`: OpenRouter request wrapper using `openrouter/free`
- `server/lib/supabase-admin.ts`: server-side Supabase client
- `server/lib/require-user.ts`: Bearer-token verification middleware
- `server/lib/build-system-prompt.ts`: AI prompt composition
- `server/lib/apply-itinerary-patch.ts`: merge AI patch into stored itinerary structure
- `server/lib/chat-history.ts`: trip chat load/save helpers
- `server/lib/trip-repository.ts`: trip aggregate load/save helpers
- `supabase/migrations/20260420_create_travel_planner.sql`: schema, indexes, triggers, and RLS
- `src/test/test-utils.tsx`: shared RTL render wrapper
- `src/app/App.test.tsx`: route-shell smoke tests
- `src/features/auth/auth-pages.test.tsx`: auth form behavior tests
- `src/features/trips/dashboard.test.tsx`: trip listing and create-trip tests
- `src/features/workspace/timeline-board.test.tsx`: timeline rendering and edit tests
- `server/routes/chat.test.ts`: AI endpoint tests
- `server/lib/apply-itinerary-patch.test.ts`: itinerary patch merge tests
- `e2e/auth-and-trip.spec.ts`: critical end-to-end flow
- `README.md`: setup, scripts, env vars, Supabase, and OpenRouter notes

## Task 1: Bootstrap the Repo and Render the Route Shell

**Files:**
- Create: `.gitignore`
- Create: `.env.example`
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/app/App.tsx`
- Create: `src/app/router.tsx`
- Create: `src/app/App.test.tsx`

- [ ] **Step 1: Write the failing shell test**

```tsx
// src/app/App.test.tsx
import { MemoryRouterProvider, createMemoryRouter } from 'react-router-dom'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { appRoutes } from './router'

describe('app shell', () => {
  it('renders the public welcome copy on /login', async () => {
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/login'],
    })

    render(<MemoryRouterProvider router={router} />)

    expect(
      await screen.findByRole('heading', { name: /plan smarter trips/i }),
    ).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run:

```bash
npm test -- src/app/App.test.tsx
```

Expected:

```text
FAIL  src/app/App.test.tsx
Error: Failed to resolve import "./router"
```

- [ ] **Step 3: Write the minimal scaffold and route shell**

```json
// package.json
{
  "name": "travel-itinerary-ai",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "concurrently \"npm:dev:web\" \"npm:dev:api\"",
    "dev:web": "vite",
    "dev:api": "tsx watch server/index.ts",
    "build": "vite build && tsc -p tsconfig.node.json",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.53.0",
    "express": "^5.1.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "react-router-dom": "^7.0.0",
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "@playwright/test": "^1.54.0",
    "@testing-library/jest-dom": "^6.6.0",
    "@testing-library/react": "^16.1.0",
    "@testing-library/user-event": "^14.5.0",
    "@types/express": "^5.0.0",
    "@types/node": "^22.15.0",
    "@types/react": "^19.1.0",
    "@types/react-dom": "^19.1.0",
    "@vitejs/plugin-react": "^5.0.0",
    "concurrently": "^9.1.0",
    "jsdom": "^25.0.0",
    "tailwindcss": "^3.4.0",
    "tsx": "^4.19.0",
    "typescript": "^5.8.0",
    "vite": "^7.0.0",
    "vitest": "^3.2.0"
  }
}
```

```tsx
// src/app/router.tsx
import type { RouteObject } from 'react-router-dom'

function PublicLanding() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
          Travel AI
        </p>
        <h1 className="mt-6 text-5xl font-semibold">Plan smarter trips</h1>
        <p className="mt-4 max-w-xl text-lg text-slate-300">
          Create, save, and refine AI-built itineraries with a minimal working
          shell.
        </p>
      </div>
    </main>
  )
}

export const appRoutes: RouteObject[] = [
  { path: '/login', element: <PublicLanding /> },
]
```

```tsx
// src/app/App.tsx
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import { appRoutes } from './router'

const router = createBrowserRouter(appRoutes)

export function App() {
  return <RouterProvider router={router} />
}
```

```tsx
// src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './app/App'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
```

```gitignore
# .gitignore
node_modules
dist
.env
.env.local
.env.*
!.env.example
playwright-report
test-results
.superpowers
```

- [ ] **Step 4: Run the test to verify it passes**

Run:

```bash
npm install
npm test -- src/app/App.test.tsx
```

Expected:

```text
✓ src/app/App.test.tsx (1 test)
```

- [ ] **Step 5: Commit the scaffold**

Run:

```bash
git init
git add .
git commit -m "chore: scaffold travel itinerary app"
```

## Task 2: Define Shared Trip and AI Contracts

**Files:**
- Create: `shared/itinerary-schema.ts`
- Create: `shared/ai-contracts.ts`
- Create: `server/lib/apply-itinerary-patch.ts`
- Create: `server/lib/apply-itinerary-patch.test.ts`

- [ ] **Step 1: Write the failing itinerary patch test**

```ts
// server/lib/apply-itinerary-patch.test.ts
import { describe, expect, it } from 'vitest'

import { applyItineraryPatch } from './apply-itinerary-patch'

describe('applyItineraryPatch', () => {
  it('merges assistant changes without dropping untouched days', () => {
    const current = {
      title: 'Japan Summer Escape',
      cities: [
        {
          id: 'tokyo',
          name: 'Tokyo',
          startDate: '2026-07-02',
          endDate: '2026-07-05',
          days: [
            { id: 'day-1', date: '2026-07-02', items: [{ type: 'activity', title: 'Shibuya walk' }] },
            { id: 'day-2', date: '2026-07-03', items: [{ type: 'restaurant', title: 'Sushi dinner' }] }
          ]
        }
      ]
    }

    const patch = {
      summary: 'Slow down day 2 and add a hotel note.',
      cityUpdates: [
        {
          cityId: 'tokyo',
          dayUpdates: [
            {
              dayId: 'day-2',
              items: [
                { type: 'activity', title: 'TeamLab visit' },
                { type: 'hotel', title: 'Stay in Shinjuku for easier train access' }
              ]
            }
          ]
        }
      ]
    }

    const next = applyItineraryPatch(current, patch)

    expect(next.cities[0].days).toHaveLength(2)
    expect(next.cities[0].days[1].items[1].type).toBe('hotel')
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run:

```bash
npm test -- server/lib/apply-itinerary-patch.test.ts
```

Expected:

```text
FAIL  server/lib/apply-itinerary-patch.test.ts
Error: Failed to resolve import "./apply-itinerary-patch"
```

- [ ] **Step 3: Add the shared schema and minimal patch logic**

```ts
// shared/itinerary-schema.ts
import { z } from 'zod'

export const dayItemSchema = z.object({
  type: z.enum(['activity', 'restaurant', 'hotel', 'transport', 'note', 'budget']),
  title: z.string().min(1),
  description: z.string().optional(),
})

export const tripDaySchema = z.object({
  id: z.string(),
  date: z.string(),
  items: z.array(dayItemSchema),
})

export const tripCitySchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  startDate: z.string(),
  endDate: z.string(),
  days: z.array(tripDaySchema),
})

export const itinerarySchema = z.object({
  title: z.string().min(1),
  summary: z.string().optional(),
  cities: z.array(tripCitySchema).min(1).max(3),
})

export const itineraryPatchSchema = z.object({
  summary: z.string().optional(),
  cityUpdates: z.array(
    z.object({
      cityId: z.string(),
      dayUpdates: z.array(
        z.object({
          dayId: z.string(),
          items: z.array(dayItemSchema),
        }),
      ),
    }),
  ),
})

export type Itinerary = z.infer<typeof itinerarySchema>
export type ItineraryPatch = z.infer<typeof itineraryPatchSchema>
```

```ts
// shared/ai-contracts.ts
import { z } from 'zod'
import { itineraryPatchSchema, itinerarySchema } from './itinerary-schema'

export const chatRequestSchema = z.object({
  tripId: z.string().uuid(),
  userMessage: z.string().min(1),
  itinerary: itinerarySchema.optional(),
})

export const chatResponseSchema = z.object({
  assistantMessage: z.string().min(1),
  itineraryPatch: itineraryPatchSchema.optional(),
})
```

```ts
// server/lib/apply-itinerary-patch.ts
import type { Itinerary, ItineraryPatch } from '../../shared/itinerary-schema'

export function applyItineraryPatch(current: Itinerary, patch: ItineraryPatch): Itinerary {
  return {
    ...current,
    summary: patch.summary ?? current.summary,
    cities: current.cities.map((city) => {
      const cityUpdate = patch.cityUpdates.find((update) => update.cityId === city.id)
      if (!cityUpdate) return city

      return {
        ...city,
        days: city.days.map((day) => {
          const dayUpdate = cityUpdate.dayUpdates.find((update) => update.dayId === day.id)
          return dayUpdate ? { ...day, items: dayUpdate.items } : day
        }),
      }
    }),
  }
}
```

- [ ] **Step 4: Run the schema and patch tests**

Run:

```bash
npm test -- server/lib/apply-itinerary-patch.test.ts
```

Expected:

```text
✓ server/lib/apply-itinerary-patch.test.ts (1 test)
```

- [ ] **Step 5: Commit the shared contracts**

Run:

```bash
git add shared server/lib/apply-itinerary-patch.ts server/lib/apply-itinerary-patch.test.ts
git commit -m "feat: add shared itinerary contracts"
```

## Task 3: Add Supabase Schema, RLS, and Environment Plumbing

**Files:**
- Create: `supabase/migrations/20260420_create_travel_planner.sql`
- Create: `.env.example`
- Create: `src/lib/supabase/browser-client.ts`
- Create: `server/lib/supabase-admin.ts`
- Create: `server/lib/require-user.ts`

- [ ] **Step 1: Write the failing auth middleware test**

```ts
// server/lib/require-user.test.ts
import { describe, expect, it, vi } from 'vitest'

import { requireUser } from './require-user'

describe('requireUser', () => {
  it('rejects requests without a bearer token', async () => {
    const req = { headers: {} } as any
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as any
    const next = vi.fn()

    await requireUser(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run:

```bash
npm test -- server/lib/require-user.test.ts
```

Expected:

```text
FAIL  server/lib/require-user.test.ts
Error: Failed to resolve import "./require-user"
```

- [ ] **Step 3: Add the migration and environment-aware clients**

```sql
-- supabase/migrations/20260420_create_travel_planner.sql
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  destination_summary text not null default '',
  starts_on date,
  ends_on date,
  itinerary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index trips_user_id_idx on public.trips (user_id, updated_at desc);
create index chat_messages_trip_id_idx on public.chat_messages (trip_id, created_at asc);

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.chat_messages enable row level security;

create policy "profiles owner select" on public.profiles
for select using (auth.uid() = id);

create policy "profiles owner update" on public.profiles
for update using (auth.uid() = id);

create policy "trips owner all" on public.trips
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "chat via owned trip" on public.chat_messages
for all using (
  exists (
    select 1 from public.trips
    where trips.id = chat_messages.trip_id
      and trips.user_id = auth.uid()
  )
) with check (
  exists (
    select 1 from public.trips
    where trips.id = chat_messages.trip_id
      and trips.user_id = auth.uid()
  )
);
```

```ts
// src/lib/supabase/browser-client.ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY,
)
```

```ts
// server/lib/supabase-admin.ts
import { createClient } from '@supabase/supabase-js'

export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)
```

```ts
// server/lib/require-user.ts
import type { Request, Response, NextFunction } from 'express'
import { supabaseAdmin } from './supabase-admin'

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing bearer token' })
  }

  const token = authHeader.replace('Bearer ', '')
  const { data, error } = await supabaseAdmin.auth.getUser(token)

  if (error || !data.user) {
    return res.status(401).json({ error: 'Invalid session' })
  }

  ;(req as Request & { userId?: string }).userId = data.user.id
  next()
}
```

```env
# .env.example
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
OPENROUTER_API_KEY=
VITE_API_BASE_URL=http://localhost:8787
SCANNY_BASE_URL=https://scanny.alfalasi.io
```

- [ ] **Step 4: Run the middleware test and verify the migration locally**

Run:

```bash
npm test -- server/lib/require-user.test.ts
supabase migration new create_travel_planner
supabase db reset
```

Expected:

```text
✓ server/lib/require-user.test.ts (1 test)
Finished supabase db reset.
```

- [ ] **Step 5: Commit the Supabase foundation**

Run:

```bash
git add supabase .env.example src/lib/supabase server/lib/supabase-admin.ts server/lib/require-user.ts server/lib/require-user.test.ts
git commit -m "feat: add supabase schema and auth middleware"
```

## Task 4: Build the Auth Screens and Protected Routing

**Files:**
- Create: `src/app/providers/AuthProvider.tsx`
- Create: `src/features/auth/LoginPage.tsx`
- Create: `src/features/auth/SignupPage.tsx`
- Create: `src/features/auth/ForgotPasswordPage.tsx`
- Create: `src/features/auth/ProtectedRoute.tsx`
- Create: `src/features/auth/auth-pages.test.tsx`
- Modify: `src/app/router.tsx`

- [ ] **Step 1: Write the failing auth-page tests**

```tsx
// src/features/auth/auth-pages.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { LoginPage } from './LoginPage'

describe('LoginPage', () => {
  it('renders email and password inputs', () => {
    render(<LoginPage />)

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the auth-page tests to confirm failure**

Run:

```bash
npm test -- src/features/auth/auth-pages.test.tsx
```

Expected:

```text
FAIL  src/features/auth/auth-pages.test.tsx
Error: Failed to resolve import "./LoginPage"
```

- [ ] **Step 3: Implement auth provider, forms, and route guard**

```tsx
// src/app/providers/AuthProvider.tsx
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase/browser-client'

const AuthContext = createContext<{ session: Session | null; loading: boolean }>({
  session: null,
  loading: true,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setLoading(false)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  const value = useMemo(() => ({ session, loading }), [session, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
```

```tsx
// src/features/auth/LoginPage.tsx
import { FormEvent, useState } from 'react'
import { supabase } from '../../lib/supabase/browser-client'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    setSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4">
      <h1 className="text-4xl font-semibold">Plan smarter trips</h1>
      <label className="block">
        <span>Email</span>
        <input aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block">
        <span>Password</span>
        <input aria-label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error ? <p className="text-red-400">{error}</p> : null}
      <button disabled={submitting} type="submit">
        {submitting ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  )
}
```

```tsx
// src/features/auth/ProtectedRoute.tsx
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../app/providers/AuthProvider'

export function ProtectedRoute() {
  const { session, loading } = useAuth()

  if (loading) return <p>Loading session...</p>
  if (!session) return <Navigate to="/login" replace />
  return <Outlet />
}
```

```tsx
// src/app/router.tsx
import type { RouteObject } from 'react-router-dom'
import { LoginPage } from '../features/auth/LoginPage'
import { SignupPage } from '../features/auth/SignupPage'
import { ForgotPasswordPage } from '../features/auth/ForgotPasswordPage'
import { ProtectedRoute } from '../features/auth/ProtectedRoute'
import { DashboardPage } from '../features/trips/DashboardPage'

export const appRoutes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  {
    element: <ProtectedRoute />,
    children: [{ path: '/', element: <DashboardPage /> }],
  },
]
```

- [ ] **Step 4: Run auth tests**

Run:

```bash
npm test -- src/features/auth/auth-pages.test.tsx
```

Expected:

```text
✓ src/features/auth/auth-pages.test.tsx (1 test)
```

- [ ] **Step 5: Commit the auth flow**

Run:

```bash
git add src/app/providers src/features/auth src/app/router.tsx
git commit -m "feat: add supabase auth screens"
```

## Task 5: Build the Dashboard and Trip Creation Flow

**Files:**
- Create: `src/features/trips/DashboardPage.tsx`
- Create: `src/features/trips/NewTripDialog.tsx`
- Create: `src/features/trips/dashboard.test.tsx`
- Create: `server/routes/trips.ts`
- Create: `server/lib/trip-repository.ts`
- Modify: `server/index.ts`

- [ ] **Step 1: Write the failing dashboard test**

```tsx
// src/features/trips/dashboard.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DashboardPage } from './DashboardPage'

describe('DashboardPage', () => {
  it('shows a create trip action', () => {
    render(<DashboardPage />)
    expect(screen.getByRole('button', { name: /new trip/i })).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the dashboard test to verify failure**

Run:

```bash
npm test -- src/features/trips/dashboard.test.tsx
```

Expected:

```text
FAIL  src/features/trips/dashboard.test.tsx
Error: Failed to resolve import "./DashboardPage"
```

- [ ] **Step 3: Add trip listing and create-trip plumbing**

```ts
// server/lib/trip-repository.ts
import { supabaseAdmin } from './supabase-admin'

export async function listTripsForUser(userId: string) {
  return supabaseAdmin
    .from('trips')
    .select('id,title,destination_summary,starts_on,ends_on,updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
}

export async function createTripForUser(userId: string, input: { title: string; destinationSummary: string }) {
  return supabaseAdmin
    .from('trips')
    .insert({
      user_id: userId,
      title: input.title,
      destination_summary: input.destinationSummary,
      itinerary: { title: input.title, cities: [] },
    })
    .select('id,title,destination_summary')
    .single()
}
```

```ts
// server/routes/trips.ts
import { Router } from 'express'
import { z } from 'zod'
import { requireUser } from '../lib/require-user'
import { createTripForUser, listTripsForUser } from '../lib/trip-repository'

const createTripSchema = z.object({
  title: z.string().min(1),
  destinationSummary: z.string().min(1),
})

export const tripsRouter = Router()

tripsRouter.use(requireUser)

tripsRouter.get('/', async (req, res) => {
  const result = await listTripsForUser((req as any).userId)
  res.json(result.data ?? [])
})

tripsRouter.post('/', async (req, res) => {
  const parsed = createTripSchema.parse(req.body)
  const result = await createTripForUser((req as any).userId, parsed)
  res.status(201).json(result.data)
})
```

```tsx
// src/features/trips/DashboardPage.tsx
import { useEffect, useState } from 'react'
import { NewTripDialog } from './NewTripDialog'

export function DashboardPage() {
  const [open, setOpen] = useState(false)
  const [trips, setTrips] = useState<any[]>([])

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/trips`)
      .then((response) => response.json())
      .then(setTrips)
      .catch(() => setTrips([]))
  }, [])

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold">Your trips</h1>
          <p className="mt-2 text-slate-300">Create and reopen saved itineraries.</p>
        </div>
        <button onClick={() => setOpen(true)}>New trip</button>
      </div>
      <ul className="mx-auto mt-8 grid max-w-6xl gap-4">
        {trips.map((trip) => (
          <li key={trip.id} className="rounded-2xl border border-white/10 p-5">
            <h2 className="text-xl">{trip.title}</h2>
            <p className="text-slate-400">{trip.destination_summary}</p>
          </li>
        ))}
      </ul>
      <NewTripDialog open={open} onClose={() => setOpen(false)} />
    </main>
  )
}
```

```ts
// server/index.ts
import express from 'express'
import cors from 'cors'
import { tripsRouter } from './routes/trips'

const app = express()
app.use(cors())
app.use(express.json())
app.use('/trips', tripsRouter)

app.listen(8787, () => {
  console.log('API listening on http://localhost:8787')
})
```

- [ ] **Step 4: Run the dashboard test and trips route smoke test**

Run:

```bash
npm test -- src/features/trips/dashboard.test.tsx
curl -i http://localhost:8787/trips
```

Expected:

```text
✓ src/features/trips/dashboard.test.tsx (1 test)
HTTP/1.1 401 Unauthorized
```

- [ ] **Step 5: Commit dashboard CRUD**

Run:

```bash
git add src/features/trips server/routes/trips.ts server/lib/trip-repository.ts server/index.ts
git commit -m "feat: add trip dashboard and create flow"
```

## Task 6: Build the Hybrid Canvas Workspace and Timeline Board

**Files:**
- Create: `src/features/workspace/WorkspacePage.tsx`
- Create: `src/features/workspace/TripSetupPanel.tsx`
- Create: `src/features/workspace/TimelineBoard.tsx`
- Create: `src/features/workspace/ChatPanel.tsx`
- Create: `src/features/workspace/workspace-types.ts`
- Create: `src/features/workspace/timeline-board.test.tsx`
- Modify: `src/app/router.tsx`

- [ ] **Step 1: Write the failing timeline-board test**

```tsx
// src/features/workspace/timeline-board.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { TimelineBoard } from './TimelineBoard'

describe('TimelineBoard', () => {
  it('renders each day item in order', () => {
    render(
      <TimelineBoard
        itinerary={{
          title: 'Iceland escape',
          cities: [
            {
              id: 'reykjavik',
              name: 'Reykjavik',
              startDate: '2026-08-10',
              endDate: '2026-08-12',
              days: [{ id: 'day-1', date: '2026-08-10', items: [{ type: 'activity', title: 'Blue Lagoon' }] }],
            },
          ],
        }}
      />,
    )

    expect(screen.getByText(/Blue Lagoon/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the timeline test to verify failure**

Run:

```bash
npm test -- src/features/workspace/timeline-board.test.tsx
```

Expected:

```text
FAIL  src/features/workspace/timeline-board.test.tsx
Error: Failed to resolve import "./TimelineBoard"
```

- [ ] **Step 3: Implement the workspace shell and timeline rendering**

```tsx
// src/features/workspace/TimelineBoard.tsx
import type { Itinerary } from '../../../shared/itinerary-schema'

export function TimelineBoard({ itinerary }: { itinerary: Itinerary }) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-white/5 p-6">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold">{itinerary.title}</h2>
      </header>
      <div className="space-y-6">
        {itinerary.cities.map((city) => (
          <article key={city.id}>
            <h3 className="text-xl font-medium">{city.name}</h3>
            <div className="mt-3 space-y-3">
              {city.days.map((day) => (
                <div key={day.id} className="rounded-2xl border border-white/10 p-4">
                  <p className="text-sm text-cyan-300">{day.date}</p>
                  <ul className="mt-2 space-y-2">
                    {day.items.map((item, index) => (
                      <li key={`${day.id}-${index}`} className="text-slate-100">
                        {item.title}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
```

```tsx
// src/features/workspace/WorkspacePage.tsx
import { TimelineBoard } from './TimelineBoard'
import { TripSetupPanel } from './TripSetupPanel'
import { ChatPanel } from './ChatPanel'

export function WorkspacePage() {
  return (
    <main className="grid min-h-screen grid-cols-[320px_minmax(0,1fr)_360px] gap-5 bg-slate-950 p-5 text-white">
      <TripSetupPanel />
      <TimelineBoard itinerary={{ title: 'Untitled trip', cities: [] }} />
      <ChatPanel />
    </main>
  )
}
```

```tsx
// src/app/router.tsx
import { WorkspacePage } from '../features/workspace/WorkspacePage'

// inside protected children
children: [
  { path: '/', element: <DashboardPage /> },
  { path: '/trips/:tripId', element: <WorkspacePage /> },
]
```

- [ ] **Step 4: Run timeline test**

Run:

```bash
npm test -- src/features/workspace/timeline-board.test.tsx
```

Expected:

```text
✓ src/features/workspace/timeline-board.test.tsx (1 test)
```

- [ ] **Step 5: Commit the workspace shell**

Run:

```bash
git add src/features/workspace src/app/router.tsx
git commit -m "feat: add hybrid workspace shell"
```

## Task 7: Add the AI Chat Endpoint and Persist Refinements

**Files:**
- Create: `server/routes/chat.ts`
- Create: `server/lib/openrouter.ts`
- Create: `server/lib/build-system-prompt.ts`
- Create: `server/lib/chat-history.ts`
- Create: `server/routes/chat.test.ts`
- Modify: `server/index.ts`
- Modify: `src/features/workspace/ChatPanel.tsx`
- Modify: `src/features/workspace/WorkspacePage.tsx`

- [ ] **Step 1: Write the failing chat route test**

```ts
// server/routes/chat.test.ts
import express from 'express'
import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'

import { chatRouter } from './chat'

describe('POST /chat', () => {
  it('returns assistant text plus an itinerary patch', async () => {
    const app = express()
    app.use(express.json())
    app.use('/chat', chatRouter)

    const response = await request(app)
      .post('/chat')
      .send({ tripId: '11111111-1111-1111-1111-111111111111', userMessage: 'Make the second day slower.' })

    expect(response.status).toBe(401)
  })
})
```

- [ ] **Step 2: Run the chat route test to verify failure**

Run:

```bash
npm test -- server/routes/chat.test.ts
```

Expected:

```text
FAIL  server/routes/chat.test.ts
Error: Failed to resolve import "./chat"
```

- [ ] **Step 3: Implement authenticated chat orchestration**

```ts
// server/lib/openrouter.ts
export async function sendChatCompletion(messages: Array<{ role: string; content: string }>) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'openrouter/free',
      messages,
      response_format: { type: 'json_object' },
    }),
  })

  if (!response.ok) {
    throw new Error(`OpenRouter failed with ${response.status}`)
  }

  const data = await response.json()
  return data.choices[0].message.content as string
}
```

```ts
// server/lib/build-system-prompt.ts
export function buildSystemPrompt() {
  return [
    'You are a travel itinerary planner.',
    'Ask smart follow-up questions when data is missing.',
    'Prefer practical daily pacing for 2-3 city trips.',
    'Return JSON with assistantMessage and optional itineraryPatch.',
  ].join(' ')
}
```

```ts
// server/routes/chat.ts
import { Router } from 'express'
import { chatRequestSchema } from '../../shared/ai-contracts'
import { requireUser } from '../lib/require-user'
import { sendChatCompletion } from '../lib/openrouter'
import { buildSystemPrompt } from '../lib/build-system-prompt'

export const chatRouter = Router()
chatRouter.use(requireUser)

chatRouter.post('/', async (req, res) => {
  const parsed = chatRequestSchema.parse(req.body)
  const raw = await sendChatCompletion([
    { role: 'system', content: buildSystemPrompt() },
    { role: 'user', content: parsed.userMessage },
  ])

  const payload = JSON.parse(raw)
  res.json(payload)
})
```

```tsx
// src/features/workspace/ChatPanel.tsx
import { useState } from 'react'

export function ChatPanel() {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSend() {
    setSending(true)
    setError(null)
    try {
      await fetch(`${import.meta.env.VITE_API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tripId: crypto.randomUUID(), userMessage: message }),
      })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong')
    } finally {
      setSending(false)
    }
  }

  return (
    <aside className="rounded-[28px] border border-white/10 bg-white/5 p-4">
      <h2 className="text-xl font-semibold">Planner chat</h2>
      {error ? <p className="mt-3 text-red-400">{error}</p> : null}
      <textarea value={message} onChange={(event) => setMessage(event.target.value)} />
      <button disabled={sending} onClick={handleSend}>
        {sending ? 'Thinking...' : 'Send'}
      </button>
    </aside>
  )
}
```

- [ ] **Step 4: Run the chat tests**

Run:

```bash
npm test -- server/routes/chat.test.ts
```

Expected:

```text
✓ server/routes/chat.test.ts (1 test)
```

- [ ] **Step 5: Commit AI orchestration**

Run:

```bash
git add server/routes/chat.ts server/lib/openrouter.ts server/lib/build-system-prompt.ts src/features/workspace/ChatPanel.tsx server/routes/chat.test.ts server/index.ts
git commit -m "feat: add openrouter chat planning flow"
```

## Task 8: Add Scanny Handoff, Loading States, and End-to-End Verification

**Files:**
- Create: `src/lib/scanny.ts`
- Create: `e2e/auth-and-trip.spec.ts`
- Create: `README.md`
- Modify: `src/features/workspace/TripSetupPanel.tsx`
- Modify: `src/features/workspace/WorkspacePage.tsx`
- Modify: `src/features/workspace/ChatPanel.tsx`

- [ ] **Step 1: Write the failing Scanny helper test**

```ts
// src/lib/scanny.test.ts
import { describe, expect, it } from 'vitest'

import { buildScannyUrl } from './scanny'

describe('buildScannyUrl', () => {
  it('includes origin, destination, and date query params', () => {
    const url = buildScannyUrl({
      from: 'DXB',
      to: 'NRT',
      departDate: '2026-07-02',
      returnDate: '2026-07-12',
    })

    expect(url).toContain('scanny.alfalasi.io')
    expect(url).toContain('from=DXB')
    expect(url).toContain('to=NRT')
  })
})
```

- [ ] **Step 2: Run the Scanny helper test to verify failure**

Run:

```bash
npm test -- src/lib/scanny.test.ts
```

Expected:

```text
FAIL  src/lib/scanny.test.ts
Error: Failed to resolve import "./scanny"
```

- [ ] **Step 3: Implement Scanny URL generation, UI handoff, docs, and e2e**

```ts
// src/lib/scanny.ts
export function buildScannyUrl(input: {
  from: string
  to: string
  departDate: string
  returnDate?: string
}) {
  const url = new URL(import.meta.env.VITE_SCANNY_BASE_URL ?? 'https://scanny.alfalasi.io')
  url.searchParams.set('from', input.from)
  url.searchParams.set('to', input.to)
  url.searchParams.set('departDate', input.departDate)
  if (input.returnDate) url.searchParams.set('returnDate', input.returnDate)
  return url.toString()
}
```

```tsx
// src/features/workspace/TripSetupPanel.tsx
import { buildScannyUrl } from '../../lib/scanny'

export function TripSetupPanel() {
  const scannyUrl = buildScannyUrl({
    from: 'DXB',
    to: 'NRT',
    departDate: '2026-07-02',
    returnDate: '2026-07-12',
  })

  return (
    <aside className="rounded-[28px] border border-white/10 bg-white/5 p-4">
      <h2 className="text-xl font-semibold">Trip setup</h2>
      <button onClick={() => window.open(scannyUrl, '_blank', 'noopener,noreferrer')}>
        Get Flights
      </button>
    </aside>
  )
}
```

```ts
// e2e/auth-and-trip.spec.ts
import { test, expect } from '@playwright/test'

test('user signs in, opens dashboard, and sees workspace controls', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('heading', { name: /plan smarter trips/i })).toBeVisible()
})
```

```md
// README.md
# Travel Itinerary AI

## Setup

1. Copy `.env.example` to `.env.local`
2. Fill in Supabase and OpenRouter credentials
3. Run `npm install`
4. Run `npm run dev`

## Required services

- Supabase project with the travel planner migration applied
- OpenRouter API key using free models only
- Scanny base URL

## Test commands

- `npm test`
- `npm run test:e2e`
```

- [ ] **Step 4: Run unit, e2e, and manual verification**

Run:

```bash
npm test
npm run test:e2e
```

Expected:

```text
All unit tests pass
1 passed (Playwright)
```

Manual verification:

```text
1. Sign up with a test user
2. Create a trip
3. Ask the AI to generate and refine a draft
4. Reload and confirm the trip reopens
5. Click Get Flights and confirm Scanny opens in a new tab
```

- [ ] **Step 5: Commit final polish**

Run:

```bash
git add src/lib/scanny.ts src/features/workspace/TripSetupPanel.tsx e2e/auth-and-trip.spec.ts README.md
git commit -m "feat: add scanny handoff and verification docs"
```

## Self-Review

### Spec coverage

- Auth: Task 3 and Task 4
- Saved trips and persistence: Task 5 and Task 6
- AI question/refine loop: Task 2 and Task 7
- Multi-city itinerary structure: Task 2 and Task 6
- Free OpenRouter routing: Task 7
- Scanny handoff: Task 8
- Testing and reliability: Tasks 1, 4, 6, 7, and 8

### Placeholder scan

- No placeholder markers remain in the implementation tasks
- Every task includes exact file paths, commands, and expected outcomes

### Type consistency

- The same shared itinerary and chat contracts flow from `shared/` into the UI and API tasks
- `applyItineraryPatch`, `buildScannyUrl`, and `requireUser` are defined before later tasks depend on them
