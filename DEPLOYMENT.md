# Deployment (Cloudflare)

## Cloudflare Workers (static assets) — current setup
`wrangler.jsonc` deploys `out/` as Workers static assets (no server code). In the Workers project's build settings:

| Setting | Value |
| --- | --- |
| Build command | `pnpm build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` |

Without `wrangler.jsonc`, `wrangler deploy` auto-detects Next.js and tries to set up OpenNext, which fails for a static export (`.next/standalone/... pages-manifest.json` not found). `public/_headers` is applied by Workers static assets too.

## Cloudflare Pages (alternative)

> Nothing has been deployed. Deploying publicly requires the project owner's explicit approval.

## Build settings
| Setting | Value |
| --- | --- |
| Framework preset | None (static) |
| Build command | `pnpm install --frozen-lockfile && pnpm build` |
| Output directory | `out` |
| Node version | `NODE_VERSION=22` |
| Environment | `GHIRAS_CONTENT_MODE` is set by the build script; do not override it to `preview` for the public site |

`public/_headers` is copied into `out/` and applied by Cloudflare Pages (CSP and security headers). `trailingSlash: true` produces `route/index.html`, which Pages serves without redirects. `out/404.html` is used for unknown paths.

## Steps
1. Owner creates a Cloudflare account (free plan is enough) and a Pages project connected to the Git repository, or uses direct upload: `npx wrangler pages deploy out --project-name ghiras`.
2. Set the build settings above.
3. Deploy a preview branch first; check `/`, `/home/`, `/quran/`, the offline mode and headers: `curl -sI https://<preview>.pages.dev | grep -i -E "content-security|x-frame|strict-transport"`.
4. Only after content review decisions, promote to production. A custom domain is optional and is the owner's decision.

## Reviewer preview (drafts visible)
`pnpm build:preview` creates a build with all draft content and a visible "preview" banner. Share it only privately (e.g. Cloudflare Access-protected preview), never as the public site.

## Updating
Every deploy gets a new service-worker cache version automatically. Users see an "update available" banner and choose when to reload.

## Rollback
Use Cloudflare Pages' "Rollback to this deployment" on a previous build.
