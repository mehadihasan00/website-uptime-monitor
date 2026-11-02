# File Map — Notes

## Root
| File | Purpose |
|------|---------|
| `package.json` | scripts + dependencies |
| `next.config.ts` | Cache Components, Turbopack Tailwind rule, `/` → `/dashboard` redirect |
| `proxy.ts` | session refresh + login protection |
| `tsconfig.json`, `eslint.config.mjs` | TypeScript / lint config |
| `AGENTS.md` | note for AI coding agents about this Next.js version |
| `.gitignore` | ignores `node_modules`, `.next`, `.env*`, `info.txt` … |

## actions/
| File | Purpose |
|------|---------|
| `sites.ts` | `createSite`, `deleteSite` |
| `endpoints.ts` | `createEndpoint`, `updateEndpoint`, `toggleEndpoint`, `deleteEndpoint` |

## app/
| Path | Purpose |
|------|---------|
| `layout.tsx` | fonts (Geist), metadata, viewport, dark mode |
| `globals.css` | Tailwind import |
| `(auth)/login/page.tsx` | login page |
| `(auth)/auth/callback/route.ts` | OAuth code → session |
| `(auth)/auth/signout/route.ts` | sign out |
| `(dashboard)/layout.tsx` | top navigation |
| `(dashboard)/dashboard/page.tsx` | summary counters |
| `(dashboard)/sites/page.tsx` | sites + status bars |
| `(dashboard)/sites/new/page.tsx` | add site |
| `(dashboard)/sites/[siteId]/endpoints/[endpointId]/page.tsx` | endpoint detail |
| `api/cron/check/route.ts` | the checker entry point |

## components/
`back-link`, `confirm-button`, `endpoint-form`, `endpoint-settings-form`,
`interval-field`, `local-time`, `oauth-buttons`, `response-chart`, `site-form`,
`status-badge`, `monitors/*` (site-card, endpoint-row, recent-bars, chevron,
types), `ui/*` (select, styles). Details in `DASHBOARD_UI.md`.

## lib/
| Path | Purpose |
|------|---------|
| `monitor/run-checks.ts` | orchestrates a whole run |
| `monitor/get-due-endpoints.ts` | due list + claim |
| `monitor/check-endpoint.ts` | one HTTP check |
| `monitor/state-machine.ts` | up / down / transitions |
| `monitor/ssrf-guard.ts` | blocks private targets |
| `alerts/index.ts` · `telegram.ts` · `discord.ts` | notifications |
| `supabase/server.ts` · `client.ts` · `admin.ts` | Supabase clients |
| `supabase/proxy.ts` | session logic used by `proxy.ts` |
| `supabase/get-user.ts` | request-time user lookup |
| `validators.ts` | zod schemas |
| `interval.ts` | minutes ⇄ value + unit |
| `bars.ts` | bar size / count |
| `format.ts` | `timeAgo` |
| `use-is-client.ts` | hydration-safe client check |

## supabase/
| Path | Purpose |
|------|---------|
| `config.toml` | local Supabase CLI config |
| `migrations/0001 … 0008` | database (see `DATABASE.md`) |

## types/
`database.ts` — TypeScript types of the database schema.

## Which doc explains what
| Question | Read |
|----------|------|
| How does it all fit together? | `ARCHITECTURE.md` |
| Tables, RLS, SQL functions, cron | `DATABASE.md` |
| How checks run every minute | `CHECKER.md` |
| When is a site "down"? | `STATE_MACHINE.md` |
| Why can't I monitor localhost? | `SSRF_GUARD.md` |
| Login and route protection | `AUTH.md` |
| Telegram / Discord | `ALERTS.md` |
| Forms, validation | `ACTIONS_AND_VALIDATION.md` |
| Pages, bars, chart | `DASHBOARD_UI.md` |
| Env vars, deploy, errors | `ENVIRONMENT_AND_DEPLOY.md` |
