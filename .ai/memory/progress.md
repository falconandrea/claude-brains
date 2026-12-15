# Progress

Current status of the repository. Task order and verification live in
[`tasks.md`](../features/claude-brains-mvp/tasks.md); parked ideas in
[`backlog.md`](../backlog.md). This file holds only what neither records.

## Status (2026-12-14)

- MVP closed; T1 migration done, global links point here.
- Latest release: `v0.2.1` (2026-12-14). Included since `v0.2.0`:
  `check-upstream` and its fixes, upstream merges into `tdd`, `research`,
  `review-diff` and `grill-with-docs`, and the Correctness pass of
  `review-diff` (severity tags, de-duplication, fix-diff probes).
- The Correctness pass was tried on a consumer repo: it found bugs that a
  green test suite missed, and held up on a second run.

## Next

- `verification-gates` T9 (retrospective, Stop hook, `/setup` defaults):
  waits on one or two consumer rollouts.
- Next step: continue the `verification-gates` rollout (four consumers done
  2026-12-09/10; two with pre-existing lint failures still to do), then T9
  once the pilots have run one to two weeks.
- `backlog.md` items (intent review, risk zones, minimal permission rules
  (skipped for now), per-project stack skills) wait for `verification-gates` to close. The first
  two become one small spec, with an effectiveness test planned afterwards.
