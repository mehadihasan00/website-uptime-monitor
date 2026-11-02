# SSRF Guard — Notes
File: `lib/monitor/ssrf-guard.ts`

## What is SSRF?
Server-Side Request Forgery: a user makes **your server** call an address it should
never reach (localhost, your database, a cloud metadata service such as
`169.254.169.254`). A monitor that fetches user-supplied URLs is a perfect target,
so every URL is checked.

## assertPublicUrl(url)
Throws unless **all** of these are true:

1. Protocol is `http:` or `https:`.
2. No username / password in the URL.
3. Hostname is not `localhost`, `*.localhost`, `*.local`, `*.internal`.
4. Every IP the hostname resolves to (`dns.lookup(..., { all: true })`) is public.

## Blocked IPv4 ranges
| Range | Meaning |
|-------|---------|
| 0.x.x.x | "this" network |
| 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 | private |
| 127.0.0.0/8 | loopback |
| 100.64.0.0/10 | carrier-grade NAT |
| 169.254.0.0/16 | link-local, cloud metadata |
| 198.18.0.0/15 | benchmarking |
| 224.0.0.0 and above | multicast / reserved |

## Blocked IPv6
`::`, `::1`, unique-local (`fc…`/`fd…`), link-local (`fe8…`–`feb…`), and
IPv4-mapped (`::ffff:a.b.c.d`) addresses whose IPv4 part is private.

## Where it is used
1. `createSite` — rejects bad URLs when a site is added.
2. `checkEndpoint` — runs again before the request **and on every redirect hop**,
   so a public site cannot redirect the checker into your private network.

## Other protections nearby
- Endpoint path is validated (`/` start, no `//` start, no spaces) and the final
  URL is built from `origin + path`.
- Response body is capped at 512 KB; at most 5 redirects.

## Known limitation
The guard resolves DNS first, then `fetch` resolves it again. A malicious DNS
server could answer differently the second time (DNS rebinding). Pinning the
resolved IP for the actual connection would close this gap.
