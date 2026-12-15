# Cutover and rollback

Owner runs every dashboard step after an explicit go; the agent runs the
checks and records them. Rollback is possible at every step.

## Preconditions

- Preview verified against the baseline; zone prepared with all records.
- DNSSEC disabled at the registrar and the DS record gone (`dig DS` empty),
  if the inventory found one.
- If the site publishes on a schedule, the next post does not fall inside the
  window.
- A weekday morning, at least two hours, owner reachable for a mail test.
- Content freeze from the merge until the web move: after the merge nothing
  deploys the old host, which keeps serving readers until the Custom Domain is
  attached.

## Steps

1. **Merge** the migration branch into `main`; confirm only CI ran. Create the
   production Worker, set the deploy hook secret, check the first build.
2. **Nameservers** (can run before the merge): re-check zone records against
   the inventory (web records DNS only, mail records DNS only), confirm no DS
   record remains, change the nameservers at the registrar, wait until the
   zone is Active. Checks: `dig NS`, site still served by the old host (no
   `cf-ray`), mail records identical, external mail test arrives in the inbox.
   Re-enable DNSSEC from Cloudflare afterwards if the domain had it.
3. **Web move**: delete every apex record (A, AAAA, CNAME), add the Custom
   Domain, proxy `www` and add the Redirect Rule, turn on Always Use HTTPS and
   Minimum TLS 1.2. Checks: baseline diff, `www` and `http` redirects with
   path and query, certificate, sitemap, robots, 404, mail test again. Add the
   checks for what the site has: feeds, content negotiation, client-side
   search in a real browser, the cron log line.
4. **Observe** seven days, then clean up the old host and unused secrets.

## Rollback

Roll back without debate if mail stops arriving and a record fix does not
restore it within an hour, if the site returns errors or TLS failures for more
than fifteen minutes, or if most sitemap URLs fail or `noindex` appears in
production. Do not roll back for cosmetic header differences.

- **Web rollback (minutes):** remove the Custom Domain, re-add the apex
  records noted before the web move (A, AAAA) as DNS only, set `www` back to DNS only, disable the Redirect
  Rule, wait about five minutes.
- **DNS rollback (hours):** restore the registrar's default nameservers; the
  old zone was never edited. If DNSSEC was on, restore the old DS record
  once the old nameservers answer. Use only if the Cloudflare zone itself is
  the problem.
- **Rebuilding the old host** (when CI built it): tag the last pre-migration
  commit before the merge and keep a workflow that deploys that tag, so the
  old pipeline runs as it was.

Keep the old host's TLS renewals possible while a rollback is still wanted.
