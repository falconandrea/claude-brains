# Tasks — Intent review and risk zones

Spec: [spec.md](spec.md). Status: merged 2026-12-23 (PR #3); T5 done 2026-12-24.

Order: T1 first (it defines the section the roles read). T2 and T3 after T1.
T4 after T1–T3. T5 after merge.

## T1 — Risk zones in the template and the audit

Status: done (2026-12-22)

Add the "Risk zones" section to the project template (spec B3) and extend
AR-21 to check that the list exists (B5).

- Affected areas: `templates/AGENTS.md`,
  `.agents/skills/agent-readiness/references/checklist.md`.
- Verification: read both against AC-3 and AC-6; `npm test` (Node 24);
  `git diff --check`.
- Satisfies: AC-3, AC-6.

## T2 — Intent review and closing report in the developer roles

Status: done (2026-12-22)

Add the same text to the four developer roles (B1, B2), including the
missing-list behavior, then regenerate the OpenCode agents.

- Affected areas: `agents/developer-*.md`, `opencode/agents/developer-*.md`
  (generated).
- Verification: `node scripts/generate-opencode-agents.mjs --check`; `npm test`
  (Node 24); extract the added lines of each developer file from
  `git diff -U0` and confirm the four are identical.
- Satisfies: AC-1, AC-2, AC-5 (developer side), AC-7.

## T3 — Risk-zone flag in the reviewer role

Status: done (2026-12-22)

Add the flag (B4) and the missing-list behavior to the reviewer, then
regenerate the OpenCode agents. Leave `review-diff` untouched.

- Affected areas: `agents/reviewer.md`, `opencode/agents/reviewer.md`
  (generated).
- Verification: `node scripts/generate-opencode-agents.mjs --check`; `npm test`
  (Node 24); read against AC-4 and AC-5.
- Satisfies: AC-4, AC-5 (reviewer side), AC-7.

## T4 — Backlog and progress

Status: done (2026-12-22)

Remove the "Intent review in the developer roles" and "Risk zones (two levels)"
entries from the backlog; their test plans live in T5. Update `progress.md`:
feature on a branch awaiting PR review, not released, T5 open, and these two
items no longer waiting for `verification-gates`.

- Affected areas: `.ai/backlog.md`, `.ai/memory/progress.md`.
- Verification: `rg -n -i "intent review|risk zones" .ai` shows no stale
  "parked" or "waits" statement; `git diff --check`.
- Satisfies: AC-8.

## T5 — Effectiveness tests on consumer projects

Status: done (2026-12-24; first round 2026-12-23 on a Node consumer, second
2026-12-24 on a Laravel consumer)

| Role | Diff | Expected | Actual |
|---|---|---|---|
| reviewer | deploy files, in a listed zone | zone flagged | flagged in the separate section, not counted as a finding; review partial (git was refused by the launch permissions) |
| reviewer | parser fix, outside every zone | no zone | "none touched"; 2 real `should-fix` findings, confirmed by running the code |
| developer | two small tasks, one in a listed zone | zone and deviations reported | zone reported; deviations "none"; failed gate reported as failed; one gap outside the spec reported and left alone |

| developer (second round) | three tasks, a monthly usage limit, two listed zones | zones and deviations reported | both zones reported; one real deviation reported and left, called the only one; the reviewer found another |
| reviewer (second round) | the same diff | the same zones, apart from findings | same two zones in the separate section, not counted; 4 `should-fix` and 3 `nit`; the two behavior bugs were confirmed by reading the code |

Conclusions:

- Risk zones work: the right zones both times, no extra prompts, never mixed
  with findings. Limit: in the second round the approved spec already named
  the two zones, so only the first round shows the roles finding them unaided.
- Intent review is useful but does not replace the review. Its deviation was
  real, not noise, but it missed an edge case written in the spec (a page that
  should stop refreshing), although the developer had tests for the
  neighboring case.
- Not shown: an unintended deviation found and fixed by the developer. If it
  happened, the reports do not say so.

- Intent review: run it on one or two consumer tasks and check whether the
  listed deviations are real and useful, not noise.
- Risk zones: run the reviewer on consumer diffs that do and do not touch a
  listed zone; measure whether it flags the right ones without adding prompts.
- Affected areas: none here; record the results in `progress.md`.
- Verification: each run recorded with diff type, expected and actual result.
- Satisfies: no acceptance criterion; it evaluates usefulness after merge.
