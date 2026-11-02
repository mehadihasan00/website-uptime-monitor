# Authentication — Notes
Files: `components/oauth-buttons.tsx`, `app/(auth)/…`, `proxy.ts`,
`lib/supabase/proxy.ts`, `lib/supabase/get-user.ts`

## Login method
OAuth only, through **Supabase Auth**: **Google** and **GitHub**.
There is no email/password form.

## Flow
```
/login → click "Continue with Google/GitHub"
   supabase.auth.signInWithOAuth({ redirectTo: <origin>/auth/callback })
→ provider consent screen
→ /auth/callback?code=...
   exchangeCodeForSession(code)   # sets the session cookie
→ redirect to /dashboard (or a safe ?next= path)
```
On failure the user is sent to `/login?error=auth`.

### Safe redirect
`next` is accepted only if it starts with `/` and not `//`, otherwise it falls
back to `/dashboard` — this blocks open-redirect attacks.

### Sign out
`POST /auth/signout` → `supabase.auth.signOut()` → redirect to `/login` (303).
The header button is a `<form method="post">`.

## proxy.ts (Next.js 16 name for middleware)
Runs on every request except static files, images and `api/cron`.

1. Creates a Supabase server client wired to the request/response cookies, so the
   session token is **refreshed** automatically.
2. Calls `supabase.auth.getClaims()` — verifies the JWT signature.
   (`getSession()` is not trusted on the server.)
3. Redirect rules:

| Situation | Result |
|-----------|--------|
| Not signed in, page is not public | → `/login` |
| Signed in, visiting `/login` | → `/dashboard` |
| Public paths: `/`, `/login*`, `/auth*` | allowed |

`/` itself redirects to `/dashboard` (see `next.config.ts`).

> For Next.js 15 or older, rename `proxy.ts` to `middleware.ts` and the function
> to `middleware`.

## getUser()
`lib/supabase/get-user.ts` calls `connection()` first. This marks the component
as **request-time** (needed with Cache Components) and then reads the user.
Pages wrap such components in `<Suspense>`.

## Three Supabase clients
| File | Runs in | Key |
|------|---------|-----|
| `server.ts` | server (cookies) | publishable |
| `client.ts` | browser | publishable |
| `admin.ts` | server only | **secret** (bypasses RLS) |

## Setup checklist
1. Supabase → Authentication → Providers → enable Google and/or GitHub.
2. Add the provider's Client ID / Secret.
3. Authentication → URL Configuration: add
   `http://localhost:3000/auth/callback` and `https://YOUR-APP/auth/callback`.
