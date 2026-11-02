# Architecture — Notes

## What is this project?
A website / API **uptime monitor**. You add a site, add paths (endpoints) to watch,
choose a check interval per path, and get alerted (Telegram / Discord) when
something goes down or recovers.

## Big picture

```
┌──────────────┐   every minute    ┌────────────────────┐
│  pg_cron     │ ────────────────▶ │ POST /api/cron/check│  (Next.js route)
│  + pg_net    │  Bearer CRON_SECRET└─────────┬──────────┘
│ (Supabase DB)│                              │ runChecks()
└──────────────┘                              ▼
                                  ┌──────────────────────┐
                                  │ 1. find due endpoints │
                                  │ 2. claim them         │
                                  │ 3. fetch each (SSRF-  │
                                  │    guarded, 10 at once)│
                                  │ 4. save check_results │
                                  │ 5. state machine      │
                                  │ 6. incidents + alerts │
                                  └──────────┬───────────┘
                                             │ service_role key
                                             ▼
                                  ┌──────────────────────┐
   Browser ──── Next.js pages ──▶ │ Supabase Postgres     │
   (OAuth login, RLS-protected    │ sites, endpoints,     │
    reads, server actions)        │ check_results,        │
                                  │ incidents             │
                                  └──────────────────────┘
```

## Two kinds of database access

| Client | Key | Used by | RLS |
|--------|-----|---------|-----|
| `lib/supabase/server.ts` / `client.ts` | publishable key + user cookie | pages, server actions | **enforced** — user sees only own rows |
| `lib/supabase/admin.ts` | secret key (service role) | cron route / checker only | bypassed |

The admin client is marked `import "server-only"`, so it can never be bundled
into browser code.

## Tech stack

| Layer | Tech |
|-------|------|
| Framework | Next.js (App Router, `proxy.ts`, Cache Components) |
| UI | React, Tailwind CSS 4, Radix UI (Select, AlertDialog), Recharts, react-icons |
| Database + Auth | Supabase (Postgres, RLS, OAuth, pg_cron, pg_net, Vault) |
| Validation | Zod |
| Hosting | Vercel (any Node host works) |

## Folder map

```
actions/      Server Actions (create / update / delete)
app/          Routes: (auth), (dashboard), api/cron/check
components/   UI pieces (forms, badges, chart, monitor cards)
lib/          Business logic: monitor/, alerts/, supabase/, validators, bars...
supabase/     SQL migrations + config.toml
types/        Database types
proxy.ts      Session refresh + route protection
```

## Request flows

**A user adds a site:** form → `createSite` action → zod validate → SSRF guard →
insert (RLS: `user_id = auth.uid()`) → redirect to `/sites?open=<id>`.

**A check runs:** see `CHECKER.md`.

**A user opens /sites:** server component → 1 query for sites+endpoints, 1 RPC for
24h overview, 1 RPC per distinct bar size → builds bar grids → renders cards.
