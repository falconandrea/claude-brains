# Tasks — Intent review and risk zones

Spec: [spec.md](spec.md). Status: merged 2026-12-23 (PR #3); T5 open.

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

Status: open (first round done 2026-12-23 on one Node consumer; a second
consumer or stack is still to try)

| Role | Diff | Expected | Actual |
|---|---|---|---|
| reviewer | deploy files, in a listed zone | zone flagged | flagged in the separate section, not counted as a finding; review partial (git was refused by the launch permissions) |
| reviewer | parser fix, outside every zone | no zone | "none touched"; 2 real `should-fix` findings, confirmed by running the code |
| developer | two small tasks, one in a listed zone | zone and deviations reported | zone reported; deviations "none"; failed gate reported as failed; one gap outside the spec reported and left alone |

Not exercised: fixing an unintended deviation, since none came up.

- Intent review: run it on one or two consumer tasks and check whether the
  listed deviations are real and useful, not noise.
- Risk zones: run the reviewer on consumer diffs that do and do not touch a
  listed zone; measure whether it flags the right ones without adding prompts.
- Affected areas: none here; record the results in `progress.md`.
- Verification: each run recorded with diff type, expected and actual result.
- Satisfies: no acceptance criterion; it evaluates usefulness after merge.
