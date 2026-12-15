---
name: cloudflare-workers-migration
description: Migrate a static or Astro site from a VPS or other host to Cloudflare Workers Static Assets with Workers Builds, DNS cutover, rollback and scheduled publishing. Use when moving a site to Cloudflare, planning a nameserver or Custom Domain cutover, or setting up a Worker with a deploy hook and cron. Not for general Wrangler or Workers questions.
metadata:
  management: local
  opencode/autoinvoke: false
---

# Cloudflare Workers migration

Playbook for moving a site to Cloudflare Workers Static Assets without
downtime and with a rollback that stays valid until the owner retires the old
host. It records the order of operations and the traps found in a real
migration. General Wrangler, Workers API and best-practice questions belong to
the `cloudflare:*` skills; do not duplicate them here.

Status: draft distilled from one migration (Astro static site, VPS source).
Items marked **unverified** have not yet been proven in production.

## Ground rules

- Split the move in two independent steps, each verifiable and reversible:
  1. **DNS move**: nameservers to Cloudflare while the web records still point
     at the old host. Readers see nothing change.
  2. **Web move**: apex to the Worker (Custom Domain) and `www` redirect at
     the edge.
- The owner executes every dashboard or registrar step after an explicit go.
  The agent prepares, runs read-only checks (`dig`, `curl`, the Cloudflare
  API) and records the results in an evidence file.
- Never touch mail records (MX, SPF, DKIM, DMARC, autodiscover). Keep them
  DNS only and identical to the inventory.
- Keep the old host running, unchanged, for at least seven days after the web
  move. It is the rollback target.

## Workflow

1. **Baseline.** Capture status, redirects and key headers of the live site
   (a small script that writes one row per URL) so later runs can be compared.
2. **Inventory DNS** before changing anything: `dig` the apex, `www`, MX, TXT,
   `_dmarc`, `autodiscover` and common DKIM selectors, and ask the owner for
   the registrar's full record export (a plain probe misses records). Note
   DNSSEC state (`dig DS`/`DNSKEY`): if a DS record exists, plan to disable
   DNSSEC at the registrar before the nameserver change.
3. **Prepare the zone.** Add the site to Cloudflare and compare the imported
   records with the inventory: the automatic scan misses records and may mark
   some as proxied. Web and mail records start as DNS only.
4. **Build the Worker** (see `references/worker-setup.md`): config, headers,
   redirects, Workers Builds, a separate preview Worker for verification.
5. **Verify on the preview** against the baseline; include a scheduled
   publishing loop if the site has one.
6. **Cutover** in the order of `references/cutover-and-rollback.md`: merge,
   production Worker, nameservers, then Custom Domain, with checks after each
   step.
7. **Observe** seven days, then propose (never perform) the cleanup of the old
   host and unused secrets or services.

## Traps (each cost time once)

- `_headers` on Workers Static Assets allows at most **100 rules**. Per-page
  headers go in a manifest the Worker reads.
- `wrangler deploy` re-applies `workers_dev` and `preview_urls` from the
  config on every build. Set both to `false` in the production config and use
  a separate `env.preview` Worker for the preview.
- The dashboard Worker name must match the name Wrangler deploys, including
  the `--env` suffix, or Workers Builds fails.
- A preview-only variable such as a global `noindex` switch must never be set
  on the production Worker.
- `run_worker_first` patterns decide which paths hit the Worker; negative
  patterns keep files such as `index.png` or `index.md` on the static path.
- pnpm 10 skips `workerd`'s postinstall unless it is in `allowBuilds`.
- `wrangler dev` does not reload `_headers`: restart before checking headers.
- Redirect Rule for `www`: use a dynamic target
  `concat("https://<apex>", http.request.uri.path)`, status 301, preserve the
  query string. The `www` record must be **proxied** or the rule never fires;
  the origin address is never reached.
- The Custom Domain cannot be attached while the apex has any record of its
  own: delete the apex A, AAAA or CNAME first, and note them for rollback.
- Changing nameservers while the registrar still publishes a DS record breaks
  resolution for validating resolvers. Remove the DS (disable DNSSEC) and wait
  for its TTL first; enable DNSSEC in Cloudflare and add the new DS only after
  the zone is Active.
- The Cloudflare API does not list Worker secrets reliably; ask the owner to
  confirm them in the dashboard.
- Remove the old host's scheduler or CI job that triggers builds once the
  pipeline moves to the Worker, and record where it lived.

## Evidence

Write an evidence file during the work: baseline diff, DNS before and after,
mail test, redirect and certificate checks, and what the agent could not
verify. Report outcomes as they are, including skipped steps.
