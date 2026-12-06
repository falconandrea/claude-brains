# Spec — claude-brains MVP

Status: approved content (2026-12-05); D1 amended 2026-12-06 (OpenCode role agents, optional). T1, T2 and T3 done; T4 in progress.
Record of the interview: [grill-checkpoint.md](grill-checkpoint.md).
Task list: [tasks.md](tasks.md).

## Goal

Rebuild the shared catalog of skills, role definitions and project templates
around Claude Code, replacing `~/dev/agent-brains` (frozen at tag `pi-final`,
commit `cd1a03b`) as the live source for global links, and give corrections to
skills a clean place to go again.

## Context

- `agent-brains` holds 67 skills (`.agents/skills/`), 4 manual extras
  (`extra/skills/`: humanizer, ponytail-review, test-review, update-skills;
  `solution-capture` is a regular skill in `.agents/skills/`), 13 profiles (`profiles/*.list`), `skills-lock.json` and
  per-skill licences. It also holds a Pi workflow engine and OpenCode adapters,
  which are out of scope here.
- Its installer (`install-global-skills.sh`) links skills into
  `~/.agents/skills` (Codex, OpenCode) and `~/.claude/skills` (Claude Code), and
  OpenCode adapters into `~/.config/opencode/`, recording 142 entries in
  `~/.agents/.agent-brains-global-manifest`. It has `--apply`, `--rollback`
  and `--doctor`; the default is a read-only preview. Rollback acts on the whole
  manifest, so it also removes the OpenCode links.
- Global links, consumer projects and `~/.claude/CLAUDE.md` still point to
  `agent-brains`.

## Decisions

| # | Decision | Why |
|---|---|---|
| D1 | Claude Code is the primary harness. Codex and OpenCode get skill links as an optional installer target. OpenCode additionally gets the role files as OpenCode agents, through a second optional flag that is off by default. OpenCode commands, hooks and plugins are not ported; Codex agents are not generated. | The user works mainly in Claude Code, but delegates quick tasks to Codex or to OpenCode with another model, and lost the Tab-selectable agents at the T1.3 cutover (research.md, Q6/Q8). |
| D2 | Migration order: copy catalog, new installer preview, old `--rollback`, new `--apply`, `--doctor`. | Old links occupy the same names, so a conservative installer would skip them; a short window without global skills is accepted. |
| D3 | Distribution is a symlink installer from a stable checkout. A Claude Code plugin is roadmap only. | Edits must show up in sessions immediately, and Codex/OpenCode need symlinks anyway. |
| D4 | Profiles become role and stack skill sets. The loading mechanism is research (T3). | Planner, developer and reviewer should each load only their own skills, which keeps context small. |
| D5 | Roles (`planner`, `developer-<stack>`, `reviewer`) are agent files that can be started by the user or delegated to by the main session. Orchestration is an instruction in `AGENTS.md`, not code. | Same file serves both uses, no automatic pipeline to build or maintain. |
| D6 | Copy all 67 skills and 5 extras. Audit overlaps with Claude Code built-ins afterwards (T5). | Migration stays a verifiable copy; curation is a separate job. |
| D7 | Port `skills-lock.json`, `update-upstream-skills.sh` and the `update-skills` extra, and keep the `.agents/skills/<name>` layout. | `npx skills` depends on the lock and layout; the remap flow is already proven. |
| D8 | Port and adapt `global-install.test.ts` and `repo.test.ts`; run with `node --test`, no dependencies; `tsc` deferred. | The installer changes links in the home directory, so it needs fixture-based tests. |
| D9 | Licences stay inside each skill; provenance is the lock; add a root MIT `LICENSE` for the repo's own content. | The lock is already the source of truth for provenance. |
| D10 | The Claude Code runner pilot (`7b13282`) is not ported. | It is Pi engine code. |
| D11 | Port `templates/` and a slim scaffold. Do not port `setup.sh` or `unlink.sh`. Per-project `setup-project` only if T3 shows roles cannot load the right skills. | Profiles and project links belong to the Pi-era model. |

## Scope

In the MVP:
- the copied catalog with Pi references removed;
- a new installer with a Claude Code target and an optional Codex/OpenCode
  skill-link target, with tests;
- the migration of global links and, one at a time, of the consumer projects;
- research on Claude Code roles and on unchecked OpenCode facts;
- the first role definitions, as far as T3 allows;
- an overlap audit against Claude Code built-ins.

Not in the MVP (roadmap): delegating work from Claude Code to Codex or
OpenCode via their CLIs, a Claude Code plugin or marketplace, automatic
orchestration of the development and review pipeline, a `setup-project`
command (unless T3 requires it).

## Target layout (to confirm in T1)

```
.agents/skills/<name>/   skills (same layout as agent-brains; npx skills needs it)
extra/skills/            manual extras
profiles/*.list          copied, reinterpreted as role/stack skill sets after T3
agents/                  role definitions (T4)
templates/               project templates (AGENTS.md, CLAUDE.md, .ai/)
skills-lock.json         provenance of upstream skills
LICENSE                  MIT, repo's own content
install-global-skills.sh installer (preview, --apply, --doctor, --rollback)
tests/                   `node --test` suites
```

Installer decisions (made in T1.2): the installer keeps the name
`install-global-skills.sh`; `--with-agents-skills` selects the Codex/OpenCode
target (`~/.agents/skills`); the manifest lives in
`~/.claude-brains/manifest`, separate from the old manifest so that AC-3 stays
checkable.

## Acceptance criteria

- AC-1 Catalog parity: every skill, extra, profile, licence and the lock from
  `agent-brains` at tag `pi-final` exists here, byte-identical, except files
  changed by T2. Verified by a hash comparison listing each difference.
- AC-2 Installer: the preview writes nothing; `--apply` links skills into
  `~/.claude/skills` and ends with an explicit COMPLETE or INCOMPLETE verdict;
  `--doctor` reports a clean state; `--rollback` removes only recorded links
  that still point into this repository. All verified on a fixture home with
  `node --test`; conflicts never overwrite existing files.
- AC-3 Cutover: after T1, no link in `~/.claude/skills` or `~/.agents/skills`
  resolves inside `~/dev/agent-brains`, and the old manifest has no remaining
  entries.
- AC-4 Upstream updates: `npx skills update <name>` runs from this repository
  on one test skill with a clean working tree, and the diff is reviewable.
- AC-5 No Pi references: no catalog or template file refers to the Pi runtime
  (`/feature` of Pi, `pi-brain`, `.pi/`, Pi package registration). False
  positives are listed with the reason they stay. A structural test guards it.
- AC-6 Consumers: each consumer project has its own record (discovery checked,
  references fixed, old links removed or confirmed absent). None is edited in
  bulk.
- AC-7 Global configuration: the change to `~/.claude/CLAUDE.md` is delivered
  as a proposed diff only and applied only after explicit approval.
- AC-8 Research: T3 answers each listed question with a primary source (link
  or quote). Anything not verified is marked unverified.
- AC-9 Roles: when role files exist, a session started as each role shows only
  that role's skills, observed in a real session. Also covers the OpenCode
  role agents once they exist.
- AC-10 Overlap audit: a table lists each catalog skill that overlaps or shadows
  a Claude Code built-in, with a proposed action; nothing is deleted without
  approval.

## Assumptions and open points

- The repository may become public. The private consumer inventory stays out
  of it from the start, and references to `agent-brains` are scrubbed in T6
  before any publication.
- T3 may change T4, and the `setup-project` question in D11.
- Whether Claude Code reads `AGENTS.md` directly is unverified here; the
  `CLAUDE.md` import (`@AGENTS.md`) stays until T3 settles it.
- Skills named in `agent-brains` as workflows (`laravel`, `nextjs`, `astro`,
  `spec-and-tasks`) and their relation to the role definitions is settled in T4.

## Roadmap after the MVP

1. Delegating development or review to Codex (`codex exec`) or OpenCode
   (`opencode run`, for example with a DeepSeek model) from a Claude Code
   session.
2. Packaging as a Claude Code plugin if the catalog is shared or if hooks and
   subagents need distribution.
3. Automatic development-then-review orchestration, if the instruction-based
   version proves too manual.
