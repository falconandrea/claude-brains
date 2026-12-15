# Worker setup

## Config shape (`wrangler.jsonc`)

- Top level is **production**: `workers_dev: false`, `preview_urls: false`,
  `observability.enabled: true`, hourly cron, `assets.directory`,
  `assets.binding`, `not_found_handling: "404-page"`.
- `run_worker_first` lists only the page routes that need Worker logic
  (for example content negotiation, trailing-slash redirects, a custom 404).
  Omit it when the site needs none. Static
  assets, search index, images and fonts stay on the static path.
- `env.preview` turns `workers_dev` on and runs the cron more often (every 10
  minutes) so the scheduled-publishing loop can be tested. Delete it after the
  cutover.

## Two Workers on purpose

| Worker | Built from | URL |
|---|---|---|
| `<name>-preview` | the feature branch, a preview flag (for example `CF_PREVIEW=1`) for a global `X-Robots-Tag: noindex` | its `workers.dev` URL |
| `<name>` | `main`, no `CF_PREVIEW` | Custom Domain only |

The production Worker is created only after the merge, because `main` does not
contain the Cloudflare files before it.

## Workers Builds settings

- Preview: production branch = the feature branch; deploy command
  `npx wrangler deploy --env preview`; non-production branch builds off.
- Production: production branch `main`; deploy command
  `npx wrangler deploy --env=""`; non-production branch builds off.
- Build command is the project build; set `NODE_VERSION` to match CI and add
  `PNPM_VERSION` if the log shows another pnpm than `packageManager`.
- Deploy hook per Worker (Settings > Builds > Deploy Hooks) and a secret
  `DEPLOY_HOOK_URL` set as **Secret** type in Variables and Secrets. Never
  commit it.

## Scheduled publishing (when the site hides future posts)

1. Each build writes a small file (for example `/next-publish.txt`) with the
   next instant a hidden post becomes visible, minus a margin.
2. The hourly cron reads that file and calls the deploy hook only when the
   instant is in the past.
3. The build then includes the post and the file moves to the next date.

A post therefore goes live within one hour of its instant, not at the minute.
Verified on a preview Worker; the first run on the production Worker is
**unverified** until a real post goes out.

## Checks after the first build

- Build log: frozen-lockfile install, the project's own build steps (type
  check, search index if any), no preview flag on production.
- `curl -sI` on the production URL: 200, expected headers.
- Settings: `workers.dev` and Preview URLs off; cron present under Trigger
  Events.
