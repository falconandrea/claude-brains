# Spec — Intent review and risk zones

Status: approved and merged 2026-12-23 (PR #3); T5 (effectiveness
tests) done 2026-12-24.
Tasks: [tasks.md](tasks.md).

## Goal

The developer roles verify a task with the project's commands, but not that the
diff matches what the spec asked for. The reviewer has no way to know which
parts of a project deserve extra care. After this change the developer compares
each task with its diff and reports deviations, and a diff that touches a
sensitive area is flagged so the user can ask for more review before merging.

## Behavior

**B1 — Intent review.** At the end of each task the developer rereads the task
line and the acceptance criteria it satisfies, compares them with the diff,
fixes unintended deviations, verifies again and lists the ones that remain and
why.

**B2 — Closing report.** The developer ends with:

- what was verified and with which commands, under the rules of
  `verification-before-completion` (referenced by name, not repeated);
- remaining deviations from the spec, stating "none" explicitly when there are none;
- whether a risk zone was touched, and which one.

**B3 — Risk zones.** `templates/AGENTS.md` has a short "Risk zones" section
with two levels only, normal and sensitive. The project lists its sensitive
areas there, preferably as paths (examples: auth, payments, migrations,
secrets, deploy). Anything not listed is normal.

**B4 — Reviewer flag.** A diff that touches a listed zone adds one
line per zone to a separate "Risk zones touched" section at the end of the
report. The line names the zone and the diff location and proposes more review
before merge. It is not a finding: it has no severity or number, is not counted
and asks for no code change. The user decides the merge.

**B5 — Audit.** AR-21 in the `agent-readiness` checklist also checks that the
list of sensitive areas exists; an unfilled placeholder does not count.

## Boundaries

Non-goals:

- A new skill, or any edit to `review-diff` or `verification-before-completion`.
- Changes to `verification-gates` or to the planner role.
- More than two risk levels, blocking a merge, hooks or permission rules.
- Adding the section to existing consumer repositories.
- Effectiveness tests on consumer projects (open task T5).

## Constraints

- This repository's `AGENTS.md` applies: English, public repository (no
  consumer names or local paths), `npm test` for catalog changes.
- Role files are live for every consumer on its next session.
- `opencode/agents/` is regenerated with
  `node scripts/generate-opencode-agents.mjs`, never edited by hand.

## Edge cases

- **No "Risk zones" section, or only the unfilled placeholder:** developer and
  reviewer say that no zones are listed. They do not guess zones, and the
  missing list is not a finding. Every project created before this change is
  in this state.
- **Examples inside the template's guidance** are not a filled list.
- **A zone named as an area without a path:** the role decides by judgement
  and says that it did.
- **A file in a zone is deleted or renamed, or is new and untracked:** the zone
  is touched.
- **A zone is touched and the review also finds a real bug there:** the bug
  keeps its own severity; the zone flag stays separate.

## Decisions

- **D1.** Intent review goes in the four `agents/developer-*.md` files with
  identical wording, not in `verification-gates`. This removes the reason it
  was parked, so the feature does not wait for `verification-gates` T9.
- **D2.** The report references `verification-before-completion`, so evidence
  rules keep one owner.
- **D3.** Zones live in the project's `AGENTS.md`, two levels only: the project
  knows its sensitive areas, and more levels would need rules nobody has asked
  for.
- **D4.** Without a list, roles say so instead of guessing: a guessed zone
  looks like project policy when it is not.
- **D5.** The zone flag is not a finding and has no severity. The
  `review-diff` severities describe defects; a flag that asks for no change
  could never be closed, so a diff in a zone would never get a clean review.
- **D6.** The wording for the reviewer lives in `agents/reviewer.md`, because
  `review-diff` is frozen until its A/B test ends.
- **D7.** AR-21 is extended and keeps its ID; no new skill, since every skill
  adds listing cost on each turn.

## Observable acceptance criteria

- **AC-1.** The four developer roles contain the same text, which requires at
  the end of each task a comparison of the task line and its acceptance
  criteria with the diff, a fix for unintended deviations, and a list of the
  ones that remain and why.
- **AC-2.** That text requires a closing report with the commands run and what
  they verified, remaining deviations (explicit "none"), and whether a risk zone was
  touched; it names `verification-before-completion` without restating its
  rules.
- **AC-3.** `templates/AGENTS.md` has a "Risk zones" section with the two
  levels, the preference for paths, the five examples and a placeholder that
  cannot be mistaken for a filled list.
- **AC-4.** Given a diff touching a listed zone, `agents/reviewer.md` requires
  a separate "Risk zones touched" section that proposes more review, states
  that its lines are not findings, and leaves the merge to the user.
- **AC-5.** Given no section or only the placeholder, the developer and
  reviewer texts require saying so and forbid guessing zones.
- **AC-6.** AR-21 keeps its ID and also checks that the list of sensitive areas
  exists.
- **AC-7.** `opencode/agents/` matches the generator output, `npm test` passes,
  `git diff --check` is clean, and `review-diff` is unchanged.
- **AC-8.** The two shipped backlog entries are removed, their test plans are
  kept in `tasks.md`, and `progress.md` records the new state.

## Residual assumptions

Made without asking; veto any of them at PR review.

- **A1.** Replaced at PR review (2026-12-23): the flag has no severity (D5).
- **A2.** One line per touched zone, not one per file.
- **A3.** A missing list is mentioned in one line, not raised as a finding.
- **A4.** The developer only reports a touched zone; it does not pause or ask
  before editing there.
- **A5.** Only new projects get the section from the template. Existing
  projects add it by hand (backlog estimate, unmeasured: 20-30 minutes each).
- **A6.** AR-21 accepts an equivalent list elsewhere only when a "Risk zones"
  section in `AGENTS.md` points to it, because the roles read only that heading. The
  checklist otherwise judges capabilities, not required files.
- **A7.** A diff that edits or removes the list itself gets no special rule.
- **A8.** Replaced at PR review (2026-12-23): `tests/repo.test.ts` checks that
  the four developer roles keep the same shared text. No test asserts the
  wording itself.
