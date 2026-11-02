# Database — Notes

All SQL lives in `supabase/migrations/` and runs in order.

| File | Purpose |
|------|---------|
| `0001_schema.sql` | Tables |
| `0002_rls.sql` | Row Level Security + grants |
| `0003_indexes.sql` | Indexes |
| `0004_stats.sql` | `endpoint_uptime`, `endpoint_response_series` |
| `0005_cron.sql` | pg_cron jobs (check every minute, purge daily) |
| `0006_overview.sql` | `endpoints_overview`, `endpoints_recent_results` |
| `0007_bucketed.sql` | `endpoints_bucketed_results` |
| `0008_long_intervals.sql` | Allow intervals up to 30 days |

---

## Tables

### sites
| Column | Notes |
|--------|-------|
| id | uuid PK |
| user_id | `default auth.uid()`, FK to `auth.users`, cascade delete |
| name | 1–100 chars |
| base_url | must match `^https?://` |
| created_at | |

### endpoints
One monitored path on a site.

| Column | Notes |
|--------|-------|
| site_id | FK → sites (cascade) |
| path | must start with `/` (default `/`) |
| method | `GET` or `HEAD` |
| interval_minutes | 1 … 43200 (30 days) after migration 0008 |
| timeout_seconds | 1 … 30 |
| expected_status | 100 … 599 (default 200) |
| keyword | optional; body must contain it (GET only) |
| failure_threshold | 1 … 10 consecutive failures before DOWN |
| is_active | paused when false |
| current_status | `unknown` / `up` / `down` — **written only by the checker** |
| consecutive_failures | **checker only** |
| last_checked_at | **checker only** |

`unique (site_id, method, path)` prevents duplicates.

### check_results
One row per check: `ok`, `status_code`, `response_ms`, `error`, `checked_at`.

### incidents
`started_at`, `resolved_at` (null = ongoing), `last_error`.
A **partial unique index** allows only one open incident per endpoint.

---

## Row Level Security

RLS is switched on for all four tables.

| Table | Authenticated user can |
|-------|------------------------|
| sites | everything on own rows (`user_id = auth.uid()`) |
| endpoints | everything, if the parent site is theirs |
| check_results | **read only**, via endpoint → site ownership |
| incidents | **read only**, same rule |

`(select auth.uid())` is wrapped in a sub-select so Postgres evaluates it once
per query instead of once per row.

### Column-level grants (important)
Users may `UPDATE` only these endpoint columns:
`path, method, interval_minutes, timeout_seconds, expected_status, keyword,
failure_threshold, is_active`.
They can **never** edit `current_status`, `consecutive_failures` or
`last_checked_at`, so nobody can fake a status from the browser.

`service_role` (the checker) gets `all` on every table.

---

## Indexes

| Index | Why |
|-------|-----|
| `endpoints_due_idx (last_checked_at) where is_active` | "what is due?" runs every minute |
| `endpoints_site_idx` | list endpoints of a site |
| `check_results_endpoint_time_idx (endpoint_id, checked_at desc)` | charts, uptime % |
| `check_results_checked_at_idx` | retention cleanup |
| `incidents_endpoint_idx` | incident list per endpoint |
| `incidents_one_open_per_endpoint` (unique, partial) | one open incident at most |

---

## SQL functions (all `security invoker`)
`security invoker` = runs with the **caller's** permissions, so RLS still applies.
All use `set search_path = ''` and fully-qualified names. `anon` / `public` have
`execute` revoked; only `authenticated` and `service_role` can call them.

| Function | Returns |
|----------|---------|
| `endpoint_uptime(endpoint_id)` | 24h / 7d / 30d: total, ok_count, uptime_pct, avg_ms |
| `endpoint_response_series(endpoint_id, hours, bucket_minutes)` | avg/max response per time bucket (chart) |
| `endpoints_overview()` | 24h uptime + avg for **every** endpoint (2 calls load the sites page) |
| `endpoints_recent_results(limit)` | latest N results per endpoint |
| `endpoints_bucketed_results(since, bucket_minutes)` | per endpoint, a jsonb array of `{t, c, f}` buckets |

`date_bin()` groups timestamps into fixed buckets. `0007` aligns buckets to the
**unix epoch** so the app can compute the exact same grid in JavaScript.
One row per endpoint (jsonb) avoids hitting the API row limit.

---

## Cron jobs (0005)
1. `uptime-check` — every minute (`* * * * *`): `net.http_post` to
   `<app_url>/api/cron/check` with `Authorization: Bearer <cron_secret>`, 55 s timeout.
2. `purge-old-check-results` — daily 03:00 UTC: deletes `check_results` older than 30 days.

`app_url` and `cron_secret` are read from **Supabase Vault** — never stored in git.
The migration unschedules old jobs with the same names first, so it is re-runnable.
