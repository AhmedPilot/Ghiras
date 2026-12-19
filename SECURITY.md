# Security

## Threat model
Static site, no backend, no secrets, no user accounts. Main risks: script injection through content or imported backups, clickjacking, supply-chain issues in dependencies, and data loss on the device.

## Controls
| Area | Control |
| --- | --- |
| Headers (`public/_headers`) | CSP `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests`; `X-Content-Type-Options: nosniff`; `X-Frame-Options: DENY`; `Referrer-Policy: strict-origin-when-cross-origin`; `Permissions-Policy` denies camera, microphone, geolocation, payment, USB; `COOP: same-origin`; HSTS |
| CSP note | `script-src` and `style-src` include `'unsafe-inline'` because Next.js static export inlines its bootstrap scripts and styles; no external origins are allowed. Moving to hashed inline scripts is on the roadmap. |
| Rendering | React escapes all text. No `dangerouslySetInnerHTML` with user data. |
| Backup import | `JSON.parse` only (no eval), 2 MB limit, strict Zod schema with length caps, href allow-list (`/^\/[a-z0-9\-/]*$/`), nicknames sanitized, failed imports change nothing, confirmation before replacing data |
| Nicknames | Markup and control characters stripped, 20-char limit |
| Parent PIN | 4–6 digits, salted SHA-256 via Web Crypto; documented as a casual barrier only |
| Service worker | Same-origin GET only; versioned caches; old caches deleted on activation; no third-party caching |
| Content integrity | Quran verified byte-for-byte; production export scanned for withheld content |
| Dependencies | Exact pin for the Quran source package; lockfile committed; run `pnpm audit` in CI |

## Reporting a vulnerability
Please report privately to the project owner (contact to be published before launch). Do not open a public issue for security problems.
