# Progress

Current status of the repository. Task order and verification live in
[`tasks.md`](../features/claude-brains-mvp/tasks.md); parked ideas in
[`backlog.md`](../backlog.md). This file holds only what neither records.

## Status (2026-12-22)

- MVP closed; T1 migration done, global links point here.
- Latest release: `v0.3.0` (2026-12-15; shared catalog reader, `full.list` removed). `v0.2.1` (2026-12-14) included since `v0.2.0`:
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
- Catalog review of 2026-12-22, on branch `refactor/catalog-review-cleanup`,
  awaiting the user's review: three skills removed, four made manual, ADRs
  settled on `.ai/adr/`, stack skills shortened. The Claude
  Code links are updated; the three obsolete links in `~/.agents/skills` are
  still to be deleted by hand, followed by
  `install-global-skills.sh --apply --with-agents-skills`. The removals call for a minor release.

## Next

- `verification-gates` T9 (retrospective, Stop hook, `/setup` defaults):
  waits on one or two consumer rollouts.
- Next step: continue the `verification-gates` rollout (four consumers done
  2026-12-09/10; two with pre-existing lint failures still to do), then T9
  once the pilots have run one to two weeks.
- `backlog.md` items (intent review, risk zones, minimal permission rules
  (skipped for now), per-project stack skills) wait for `verification-gates` to close. The first
  two become one small spec, with an effectiveness test planned afterwards.

Last architecture review: 2026-12-15 (done: shared `scripts/catalog.mjs` for profiles and role skills, `profiles/full.list` removed; provenance module left for later)
