# AGENTS.md — Project Directives

> Stable agent policy for this project. Volatile status lives in `.ai/memory/progress.md`, never here.

## Ownership and precedence

One fact type, one owner:

| Fact | Owner |
|---|---|
| Instructions and stable agent policy | `AGENTS.md` (this file) |
| Product, architecture, domain, stack, design system | `.ai/context/` |
| Architecture decisions (ADRs) | `.ai/adr/` |
| Approved feature requirements and ordered tasks | `.ai/features/<feature>/` |
| Non-obvious, project-specific, reusable lessons | `.ai/memory/lessons.md` |
| Current phase, active task, blockers, next actions | `.ai/memory/progress.md` |
| Conversation/session narrative | Session transcript or the active session — never project docs |
| Implementation facts | Code, tests, config, migrations, database schema |

When sources conflict, resolve in this order:

current user request and approved feature spec
→ project `AGENTS.md`
→ scoped context/ADRs
→ curated lessons
→ session history

Code and database artifacts remain authoritative for implementation facts. Do not duplicate them into docs, and do not create a second source of truth.

## Context routing

Load context **by task**, never the whole `.ai/` tree. Read a file only when the task touches its area.

| Task area | Read |
|---|---|
| General orientation | `AGENTS.md`, `.ai/context/TECH_STACK.md`, `.ai/memory/progress.md`, `.ai/memory/lessons.md` |
| UI work | `.ai/context/DESIGN_SYSTEM.md` when present and filled (scaffolded projects include the template; if missing or still placeholder, derive conventions from existing components or ask) + the `designer` skill and the one relevant UI skill |
| Anything else | The skill or `.ai/context/` file matching the area; `APP_FLOW.md`, `GLOSSARY.md`, `database_schema.mmd`, ADRs only when needed |

Skill details live in the skills themselves — do not preload or copy them here.

## Stable directives

- For non-trivial feature work, follow the `spec-and-tasks` skill: no code before the approved `spec.md` + `tasks.md`. Small fixes need no spec.
- Read `.ai/context/TECH_STACK.md` before technical decisions; `.ai/memory/lessons.md` before starting work.
- Update `.ai/memory/progress.md` when completing a task from the task list or when the phase, a blocker or the next action changes; small fixes, typos and dependency bumps are not logged (Git history records them). Revise current state,
  blockers and open next actions in place, keeping evidence links and limits.
  Blockers live in its Blockers section. Detailed completion history belongs in
  its canonical owner; read linked history only when the task needs historical
  evidence. Use `progress-gardener` for accumulated-history cleanup with proposal approval.
- Enforce first: when the user corrects you or a lesson is about to be recorded, first propose a check that enforces it (test, arch rule, lint rule, type, config-contract test) whose failure message says what to do instead. Record a `lessons.md` line only for what no check can express, or point the line to the check with `Refs:`.
- Never install a dependency without checking it is not already present.
- Never store credentials, temporary URLs, or personal data in auto-loaded files.
- UI decisions defer to `.ai/context/DESIGN_SYSTEM.md`; deviations need explicit user approval.

## Verification

- While iterating: the smallest check that proves a behavior change (one targeted test, the affected route, or a typecheck of the touched file).
- For a migration, another risky change or a hard-to-reproduce bug, check as much as the risk needs.
- Done gate: before calling a task done, run the project's `check` command (`composer check` or `<package manager> run check`) once and report its real result. Without a `check`, say so and report the targeted checks that ran; the user can set one up with `/verification-gates`.
- A check that needs an unavailable service (database, containers) is reported as not run, never as passed.
- Manual mode ("verifica manuale" / "manual verify" / "don't run anything"): run nothing, not even `check`; output the exact commands for the user (`check` first), what each verifies and what success looks like, and wait for pasted failures. Say plainly that the work is unverified. It overrides the done gate.
- Checks are tightened freely and loosened only with the user's approval and a stated reason. Loosening covers: lowering an analysis level, ignore or baseline entries, disable comments, skipped or focused tests, weakened assertions, `--no-verify`, and tool config edited to make a check pass. Show the diff and the reason before updating snapshots. When a rule looks wrong, stop and name it.

## Risk zones

Two levels only: **sensitive** (listed below; the reviewer proposes more review before merge when a change touches one) and **normal** (everything not listed).

<!-- List this project's sensitive areas below, preferably as paths. Examples: auth, payments, migrations, secrets, deploy. -->
- _Not filled in yet._

## Unattended runs

Applies when the user says they will not be there to answer (overnight, "work on this while I'm away"). An approved spec is still required for non-trivial work.

- **Decide and record.** When the spec leaves a choice open, take the first that settles it: the defaults below, the pattern already in the code, the option that is easiest to undo. Add one line under `## Unattended decisions` in the feature's `tasks.md` (without a feature folder, in the final report): the choice, the alternative, why, and how to undo it.
- **Park what is the user's to decide.** Anything that cannot be undone, changes an acceptance criterion, goes into a risk zone beyond what the spec says, or needs approval under another rule here (commit, push, loosening a check) waits. Record the question, leave that task open, and continue with the next task that does not depend on it.
- **Evidence settles review disagreements.** A finding with a failing test or a reproducible case gets fixed. One without goes in the report, unresolved.
- **Open the final report with what needs the user**: parked questions first, then the decisions made, then the work done and its `check` result.

<!-- List this project's defaults below, as "prefer X over Y, because Z". Five or six lines at most. Examples: fewer dependencies over less code; a visible error over a silent fallback. -->
- _No defaults filled in yet._

## Conventions

<!-- Customize per project -->
- Follow existing code style and naming; code and comments in English.
- Comments explain *why*: a non-obvious choice, workaround, external constraint or rejected alternative. If a line needs a *what* comment, rename or extract instead.
- A comment describes the code as it is now. Change history belongs in the commit or PR, and removed code in Git.
- A TODO/FIXME carries a concrete reason, and exists only when asked or truly needed.
- Do not commit or push — the user reviews before committing.
- Respond in Italian unless the context requires English. Be concise; ask when in doubt, except in an unattended run.
