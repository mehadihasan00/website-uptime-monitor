# Server Actions & Validation — Notes
Files: `actions/sites.ts`, `actions/endpoints.ts`, `lib/validators.ts`, `lib/interval.ts`

## What is a Server Action?
A function marked `"use server"` that runs on the server and is called straight
from a `<form action={...}>`. No separate API route is needed.

Forms that show errors use `useActionState`; actions return `FormState`:
`{ error?: string; ok?: boolean } | null`.

## Sites (`actions/sites.ts`)
| Action | What it does |
|--------|--------------|
| `createSite` | zod validate → `assertPublicUrl` → normalize URL (origin + path, trailing `/` removed) → insert → redirect to `/sites?open=<id>` |
| `deleteSite` | validate uuid → delete (RLS decides ownership) → redirect `/sites` |

## Endpoints (`actions/endpoints.ts`)
| Action | What it does |
|--------|--------------|
| `createEndpoint` | validate → insert. Duplicate (`23505`) gives "GET /path is already monitored for this site" |
| `updateEndpoint` | updates interval, timeout, expected status, threshold, keyword. Checks that a row was really changed |
| `toggleEndpoint` | pause / resume (`is_active`) |
| `deleteEndpoint` | delete endpoint (its history and incidents cascade) |

After every write: `revalidatePath("/sites")` (and the site / endpoint page) so the
UI refreshes.

## Security
- Every id is checked with `z.string().uuid()`.
- The user's own session client is used, so **RLS** is the real permission check.
- Users cannot write status columns (column-level grants).

## Validation rules (`lib/validators.ts`)

**Site**
| Field | Rule |
|-------|------|
| name | trimmed, 1–100 chars |
| baseUrl | valid URL, http/https only |

**Endpoint**
| Field | Rule |
|-------|------|
| path | starts with `/`, not `//`, no spaces, ≤ 200 |
| method | `GET` or `HEAD` |
| intervalMinutes | whole number, 1 … 43 200 (30 days) |
| timeoutSeconds | whole number, 1 … 30 |
| expectedStatus | 100 … 599 |
| failureThreshold | 1 … 10 |
| keyword | ≤ 100 chars, empty string → `null` |

The same limits exist as CHECK constraints in SQL (defence in depth).

## Interval helper (`lib/interval.ts`)
The form has a number + unit (minutes / hours / days).

| Function | Example |
|----------|---------|
| `intervalToMinutes("3","days")` | 4320 (NaN if invalid) |
| `splitInterval(120)` | `{ value: 2, unit: "hours" }` (largest unit that divides evenly) |
| `formatInterval(4320)` | `"3 days"` |

`MAX_INTERVAL_MINUTES = 43_200`.
