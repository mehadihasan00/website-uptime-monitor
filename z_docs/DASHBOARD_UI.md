# Dashboard & UI — Notes

## Pages
| Route | File | Shows |
|-------|------|-------|
| `/login` | `app/(auth)/login/page.tsx` | OAuth buttons, error message |
| `/dashboard` | `app/(dashboard)/dashboard/page.tsx` | 4 counters: Endpoints, Up, Down, Paused |
| `/sites` | `.../sites/page.tsx` | Site cards with endpoints and status bars |
| `/sites/new` | `.../sites/new/page.tsx` | Add-site form |
| `/sites/[siteId]/endpoints/[endpointId]` | `.../[endpointId]/page.tsx` | Endpoint detail |

`/` redirects to `/dashboard`.

## Cache Components pattern
`next.config.ts` enables `cacheComponents` and `partialPrefetching`. Pages split
into a static shell and a `<Suspense>` block that does the request-time work
(`getUser()`, database reads), showing "Loading…" meanwhile.

## Endpoint detail page
Loads five things in parallel:
1. the endpoint + its site
2. `endpoint_uptime` → cards for 24h / 7d / 30d uptime and 24h average response
3. `endpoint_response_series` → line chart (24h, 15-minute buckets)
4. last 20 `check_results` → table (time, OK/Failed, status, ms, error)
5. last 10 `incidents` → Ongoing / Resolved with duration

Plus a Settings card (`EndpointSettingsForm`). Unknown id → `notFound()`.

## Status bars on /sites
Each bar is a **time bucket**. Bar size follows the endpoint's interval
(`lib/bars.ts`):

```
barMinutes = clamp(interval × 2, min 60 min, max 30 days)
bars       = min(72, floor(43 200 / barMinutes)), at least 1
```

| Interval | Bar size | Bars |
|----------|----------|------|
| 1 / 5 / 10 / 30 min | 1 hour | 72 (3 days) |
| 1 day | 2 days | 15 (30 days) |

Why: with a daily check, a 1-hour bar would be empty almost always.

**How the grid is built**
1. Collect the distinct bar sizes of all endpoints.
2. For each size call `endpoints_bucketed_results(since, bucket_minutes)` once.
3. The app builds the same epoch-aligned grid in JS and fills each slot with
   `{checks, failures}` from the matching bucket (empty slot = no data).

**Colors:** 🟢 all checks passed · 🟡 some failed · 🔴 mostly failed · ⚪ no data.

## Site badge (SiteCard.summarize)
No endpoints → "No endpoints" · all paused → "All paused" · any down → "N down" ·
any pending → "Pending" · otherwise "All up".

## Components
| Component | Purpose |
|-----------|---------|
| `status-badge` | Up / Down / Pending / Paused pill |
| `monitors/site-card` | collapsible `<details>` site card |
| `monitors/endpoint-row` | endpoint facts, bars, pause/delete buttons |
| `monitors/recent-bars` | draws the bars |
| `response-chart` | Recharts line chart (rendered after hydration via `useIsClient`) |
| `confirm-button` | Radix AlertDialog confirm before delete |
| `endpoint-form`, `endpoint-settings-form`, `site-form` | forms with `useActionState` |
| `interval-field` | number + unit input |
| `local-time` | shows a timestamp in the viewer's timezone |
| `ui/select`, `ui/styles` | shared select and button classes |

## Styling
Tailwind CSS 4 (via `@tailwindcss/turbopack`), automatic dark mode
(`colorScheme: "light dark"`), mobile-first layouts. Private app, so
`robots: noindex`.
