# Checker — Notes
Files: `app/api/cron/check/route.ts`, `lib/monitor/get-due-endpoints.ts`,
`lib/monitor/check-endpoint.ts`, `lib/monitor/run-checks.ts`

## 1. The cron route
`POST /api/cron/check` (GET also works, handy for manual tests).

- `maxDuration = 60` seconds.
- Auth: header `Authorization: Bearer <CRON_SECRET>`.
  - If `CRON_SECRET` is not set → always **401** (never runs unprotected).
  - Compared with `timingSafeEqual` (constant-time) after a length check.
- Calls `runChecks()` and returns `{ ok, due, failed, wentDown, recovered }`.
- `proxy.ts` excludes `api/cron` from the login redirect, because this route
  uses the secret instead of a user session.

Manual test:
```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/check
```

## 2. runChecks() — step by step

```
now = new Date()
due = getDueEndpoints(now)          # which endpoints need a check?
if none -> return zeros
claimEndpoints(due ids, now)        # stamp last_checked_at = now
checked = mapLimit(due, 10, checkEndpoint)   # 10 at a time
insert all results into check_results
for each endpoint:
    next = nextState(prev, ok)      # see STATE_MACHINE.md
    update current_status + consecutive_failures
    went_down  -> open incident + sendAlert("down")
    recovered  -> close incident + sendAlert("recovered")
```

### Why "claim" before checking?
`last_checked_at` is stamped with the run's **start time** *before* the slow
network calls. That prevents drift (a 5-min interval stays 5 min) and stops a
second overlapping run from checking the same endpoint twice.

### Why 15 seconds of slack?
pg_cron fires at the top of the minute, but a run finishes a few seconds later.
Without slack, a 1-minute interval would be seen as "not yet due" and slip to
2 minutes. An endpoint is due when:

```
last_checked_at is null
OR now - last_checked_at >= interval_minutes * 60s - 15s
```

### Concurrency
`mapLimit(items, 10, fn)` runs at most 10 checks at the same time using a small
worker pool (shared `next` index, each worker loops until the list is empty).

## 3. checkEndpoint() — one check

1. Build the URL from `origin + base path + endpoint path`
   (so a path like `//evil.com` can never change the host).
2. Loop up to **5 redirects**. On **every hop** run `assertPublicUrl()` (SSRF guard).
3. `fetch` with `redirect: "manual"`, `cache: "no-store"`,
   user-agent `UptimeMonitor/1.0`.
4. Redirect handling: a 3xx with a `Location` is followed **unless** the user
   expects that exact status (e.g. expected_status = 301).
5. Body is read only when a keyword is set **and** method is GET.
   It is capped at **512 KB**.
6. Result is OK only if status == expected_status **and** (no keyword or the body
   contains it).
7. Timeout: `AbortSignal.timeout(timeout_seconds)` plus `Promise.race` with a
   rejecting promise, so a stuck connection still fails on time.
8. Any exception becomes `{ ok:false, error }`; the error text includes the
   network error code when available, e.g. `fetch failed (ECONNREFUSED)`.

Possible error messages: `Expected status 200, got 503`,
`Keyword not found in response body`, `Timed out after 10s`,
`Too many redirects (more than 5)`, SSRF messages.

## 4. Incidents
- `went_down` → insert into `incidents`. If an open one already exists the unique
  partial index raises `23505`, which is ignored on purpose.
- `recovered` → set `resolved_at` on the open incident of that endpoint.

## 5. Data retention
Daily job deletes check history older than 30 days (see `DATABASE.md`).
