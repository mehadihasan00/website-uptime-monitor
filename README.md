# 🟢 Uptime Monitor

## 📄 License

[![License: AGPL v3](https://img.shields.io/badge/License-AGPLv3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)

Copyright © 2026 **Md. Mehadi Hasan**.

Uptime Monitor is licensed under the [GNU Affero General Public License v3.0](./LICENSE) (AGPL-3.0-only), with additional attribution and naming terms under Section 7 of the AGPL-3.0. See the [NOTICE.md](./NOTICE.md) file for details.

Created by **Md. Mehadi Hasan**.

🔗 **Live demo:** [mehadi-uptime-monitor.vercel.app](https://mehadi-umptime-monitor.vercel.app)

A website and API uptime monitor built with **Next.js**, **Supabase** and **Tailwind CSS**. Add a site, pick the paths you want to watch, set a check interval for each one, and get an alert on **Telegram** or **Discord** when something goes down or comes back up.

---

## ✨ Features

- 🔐 **Sign in with Google or GitHub** (Supabase Auth)
- 🌐 **Sites and endpoints**: monitor many paths per site (`GET` or `HEAD`)
- ⏱️ **Custom check interval** per endpoint, from 1 minute to 30 days
- ✅ **Flexible checks**: expected status code, timeout (1–30 s) and an optional keyword that must appear in the response body
- 🛡️ **Failure threshold**: an endpoint goes DOWN only after N failures in a row, so there are no false alarms
- 🔔 **Alerts** on Telegram and Discord, sent once when it goes down and once when it recovers
- 📊 **Dashboard**: uptime for 24h / 7d / 30d, average response time, response-time chart, status bars and incident history
- ⏸️ **Pause, resume and delete** endpoints and sites
- 🌙 **Dark mode** and a mobile-friendly layout

---

## 🧱 Tech Stack

| Layer             | Technology                                     |
| ----------------- | ---------------------------------------------- |
| Framework         | Next.js (App Router) · React · TypeScript      |
| Styling           | Tailwind CSS 4 · Radix UI                      |
| Charts            | Recharts                                       |
| Database and Auth | Supabase (Postgres, Row Level Security, OAuth) |
| Scheduler         | Supabase `pg_cron` + `pg_net`                  |
| Validation        | Zod                                            |
| Hosting           | Vercel                                         |

---

## 🔄 How it works

```
pg_cron (every minute)
      │  POST + Bearer CRON_SECRET
      ▼
/api/cron/check  →  find due endpoints  →  check them (10 at a time)
      │
      ▼
save results → update status → open / close incident → send alert
```

1. `pg_cron` calls the app's `/api/cron/check` route every minute.
2. The route finds endpoints whose interval has passed and checks them.
3. Results are stored; a state machine decides whether an endpoint is **up** or **down**.
4. When the state really changes, an incident is opened or closed and an alert is sent.
5. Check history older than **30 days** is deleted every night.

---

## 📁 Project Structure

```
├── actions/        Server Actions (sites, endpoints)
├── app/
│   ├── (auth)/         login, OAuth callback, sign out
│   ├── (dashboard)/    dashboard, sites, endpoint detail
│   └── api/cron/check/ the checker route
├── components/     UI components
├── lib/
│   ├── monitor/    checker, state machine, SSRF guard
│   ├── alerts/     Telegram and Discord
│   └── supabase/   server, browser and admin clients
├── supabase/migrations/   database (0001 to 0008)
├── types/          database types
├── proxy.ts        session refresh and route protection
└── z_docs/         detailed documentation
```

---

## ⚙️ Getting Started

### Requirements

- Node.js 20+
- A [Supabase](https://supabase.com) project
- (Optional) A Telegram bot and/or a Discord webhook

### 1. Install

```bash
git clone <your-repo-url>
cd website-uptime-monitor
npm install
```

### 2. Environment variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
CRON_SECRET=a-long-random-string

# optional alerts
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
DISCORD_WEBHOOK_URL=
```

Generate a secret with `openssl rand -hex 32`.
Never expose `SUPABASE_SECRET_KEY` to the browser.

### 3. Database

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

This runs all migrations in `supabase/migrations/` (tables, RLS, indexes, SQL functions and cron jobs).

### 4. Authentication

In Supabase go to **Authentication → Providers**, enable **Google** and/or **GitHub**, then add these redirect URLs:

```
http://localhost:3000/auth/callback
https://YOUR-APP.vercel.app/auth/callback
```

### 5. Cron secrets (once)

Run in the Supabase **SQL Editor**:

```sql
select vault.create_secret('https://YOUR-APP.vercel.app', 'app_url');
select vault.create_secret('YOUR_CRON_SECRET',            'cron_secret');
```

`cron_secret` must be the same value as `CRON_SECRET` in your environment.

### 6. Run

```bash
npm run dev
```

Open http://localhost:3000.

> `pg_cron` runs in Supabase's cloud and cannot reach `localhost`. To test checks locally, call the route yourself:
>
> ```bash
> curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/check
> ```

---

## 🚀 Deploy

1. Push the repo to GitHub and import it in **Vercel**.
2. Add all environment variables.
3. Deploy, then make sure the Vault secret `app_url` points to your production URL.
4. In Supabase, check that the `uptime-check` cron job runs every minute.

---

## 🔒 Security

- **Row Level Security** on every table, so users only see their own data
- Users **cannot edit** status columns (column-level grants); only the checker can
- **SSRF protection**: `localhost`, private IP ranges and cloud-metadata addresses are blocked, and the check is repeated on every redirect
- Cron route protected by a secret and compared in constant time
- The service-role key is used only in server-only code
- Discord alerts can never ping `@everyone`
- Secrets live in environment variables and Supabase Vault, never in git

---

## ⚠️ Known Limitations

- Only `GET` and `HEAD` checks. Keyword matching works with `GET` only.
- Alerts use one shared Telegram chat / Discord channel (set by environment variables), not one per user.
- The SSRF guard resolves DNS before the request, so a DNS-rebinding attack is theoretically possible.
- Login is OAuth only (Google and GitHub).

---

## 📚 Documentation

Detailed notes are in the [`z_docs/`](./z_docs) folder:

| File                        | Topic                                     |
| --------------------------- | ----------------------------------------- |
| `ARCHITECTURE.md`           | Overall design and data flow              |
| `DATABASE.md`               | Tables, RLS, indexes, SQL functions, cron |
| `CHECKER.md`                | How checks run every minute               |
| `STATE_MACHINE.md`          | When an endpoint is "down"                |
| `SSRF_GUARD.md`             | Private-address protection                |
| `AUTH.md`                   | Login and route protection                |
| `ALERTS.md`                 | Telegram and Discord                      |
| `ACTIONS_AND_VALIDATION.md` | Server Actions and Zod rules              |
| `DASHBOARD_UI.md`           | Pages, status bars, chart                 |
| `ENVIRONMENT_AND_DEPLOY.md` | Env vars, deploy, troubleshooting         |
| `FILE_MAP.md`               | What every file does                      |

---

## 📄 License

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)

Copyright © 2026 **Md. Mehadi Hasan**.

This project is licensed under the [GNU General Public License v3.0](./LICENSE).

## 👤 Author

**Made by Md. Mehadi Hasan**
