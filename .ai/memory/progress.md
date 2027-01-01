# Progress

Current status of the repository. Task order and verification live in
[`tasks.md`](../features/claude-brains-mvp/tasks.md); parked ideas in
[`backlog.md`](../backlog.md). This file holds only what neither records.

## Status (2026-12-28)

- MVP closed; T1 migration done, global links point here.
- Latest release: `v0.6.0` (2026-12-28; plugin marketplace, optional skills,
  roles moved to `roles/`). `v0.5.0` (2026-12-24; `shadcn` removed, lighter Next.js role,
  intent review, risk zones, `verification-gates` updates). `v0.4.0` (2026-12-22; catalog review: three skills removed, four
  made manual, ADRs on `.ai/adr/`, stack skills shortened, role models set).
  First real task with the shortened skills and a Sonnet developer role
  (2026-12-24, Laravel): project gate green, no blocking finding, 4 `should-fix`
  from the review. One run, no comparison with another model. `v0.3.0` (2026-12-15): shared catalog reader, `full.list` removed. `v0.2.1` (2026-12-14) included since `v0.2.0`:
  `check-upstream` and its fixes, upstream merges into `tdd`, `research`,
  `review-diff` and `grill-with-docs`, and the Correctness pass of
  `review-diff` (severity tags, de-duplication, fix-diff probes).
- The Correctness pass was tried on a consumer repo: it found bugs that a
  green test suite missed, and held up on a second run.
- First A/B of `review-diff` against a plain, well-aimed review prompt
  (2026-12-15, two consumer repos, one run per arm, same model, fresh
  context, read-only): similar bugs found, each arm caught one real issue the
  other missed, and the most serious finding was shared. The skill cost
  roughly 1.4 to 2.6 times less, ran faster, and reported by axis with
  severity tags and an explicit "checks run" section. So the evidence supports
  "cheaper and better presented", not "finds more bugs". Limits: the
  integration suites could not run in either repo, so the fix-diff probes were
  never exercised; variance between runs of the same arm was high; a setup
  mistake (an `--exclude '.env*'` in the snapshot copy) produced the same false
  positive in both arms, so snapshot copies must not drop tracked files.

## Next

- Gate proof in `verification-gates` (planted bugs) and "Unattended runs" in
  `templates/AGENTS.md`: in review on `feat/prove-gate-and-unattended-runs`.
  After the merge: prove the gate of one consumer, and copy the new section
  into one consumer before its next unattended run.
- Plugin packages next to the installer
  ([spec](../features/plugin-packages/spec.md),
  [tasks](../features/plugin-packages/tasks.md)): closed 2026-12-28,
  released in `v0.6.0`; the maintainer's machine is upgraded.
- `verification-gates` closed 2026-12-24 with T9
  ([retrospective](../features/verification-gates/spec.md#retrospective-2026-12-24)):
  nine consumers have a `check`, no Stop hook. Released in `v0.5.0`.
- Released in `v0.5.0`: `shadcn` removed from the catalog, and
  `next-bundle-optimizer` updated; it and `next-performance`, which routes to
  it, left the `developer-nextjs` role (ordinary sessions keep both).
- Intent review and risk zones
  ([spec](../features/intent-review-risk-zones/spec.md)): merged
  2026-12-23 (PR #3), released in `v0.5.0`. T5 closed 2026-12-24 after two consumers
  ([results](../features/intent-review-risk-zones/tasks.md)): risk zones work;
  intent review helps but misses some deviations, so the review stays necessary.
- Per-project stack skills are shelved after a new measurement (see `backlog.md`).

Last architecture review: 2026-12-15 (done: shared `scripts/catalog.mjs` for profiles and role skills, `profiles/full.list` removed; provenance module left for later)
