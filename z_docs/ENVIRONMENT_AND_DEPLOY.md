# Environment & Deploy — Notes

## Environment variables
Create `.env.local` (git-ignored by `.env*`). Never commit it.

| Variable | Required | Used for |
|----------|----------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL (browser + server) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes | public key, respects RLS |
| `SUPABASE_SECRET_KEY` | yes | **server only**, bypasses RLS (checker) |
| `CRON_SECRET` | yes | protects `/api/cron/check` |
| `TELEGRAM_BOT_TOKEN` | optional | Telegram alerts |
| `TELEGRAM_CHAT_ID` | optional | Telegram alerts |
| `DISCORD_WEBHOOK_URL` | optional | Discord alerts |
| `NEXT_PUBLIC_SITE_URL` | optional | `metadataBase` (falls back to `VERCEL_PROJECT_PRODUCTION_URL`, then `http://localhost:3000`) |

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
CRON_SECRET=a-long-random-string
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
DISCORD_WEBHOOK_URL=
```

Generate a secret: `openssl rand -hex 32`

> `SUPABASE_SECRET_KEY` must never get a `NEXT_PUBLIC_` prefix.

## Local development
```bash
npm install
npm run dev        # http://localhost:3000
```
`dev` uses `cross-env NODE_OPTIONS=--max-http-header-size=32768` so large auth
cookies do not cause "header too large" errors.

pg_cron lives in Supabase's cloud and **cannot reach localhost**. To test checks
locally call the route by hand:
```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/check
```

## Supabase setup
1. Create a project.
2. Run the migrations in order:
   ```bash
   npx supabase login
   npx supabase link --project-ref <ref>
   npx supabase db push
   ```
   (or paste each file into the SQL Editor, `0001` → `0008`).
3. Enable Google / GitHub in Authentication → Providers and add the redirect URLs
   (see `AUTH.md`).
4. Store the cron secrets **once** in the SQL Editor (Vault):
   ```sql
   select vault.create_secret('https://YOUR-APP.vercel.app', 'app_url');
   select vault.create_secret('YOUR_CRON_SECRET',            'cron_secret');
   ```
   `cron_secret` must be the same value as the `CRON_SECRET` env var.
5. `0005_cron.sql` enables `pg_cron` and `pg_net` and schedules the jobs.

## Deploy to Vercel
1. Import the repo.
2. Add all environment variables.
3. Deploy, then make sure Vault `app_url` points to the production URL.
4. Check Supabase → Integrations → Cron: the `uptime-check` job should run every minute.

`maxDuration = 60` on the cron route; very large numbers of endpoints may need a
plan that allows long function runs.

## Troubleshooting
| Problem | Check |
|---------|-------|
| Endpoints stay "Pending" | cron job not running; `app_url` / `cron_secret` wrong in Vault; route returns 401 |
| 401 from `/api/cron/check` | `CRON_SECRET` missing or different from Vault `cron_secret` |
| Login loops back to `/login` | redirect URL not added in Supabase; provider keys wrong |
| "Target resolves to a private address" | the site points to localhost / private IP (blocked by design) |
| No alerts | env vars empty, or Discord URL not a discord.com webhook |
| 1-minute interval checks every 2 min | see slack explanation in `CHECKER.md` |
