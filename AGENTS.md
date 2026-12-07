# AGENTS.md — claude-brains repository directives

> Stable policy for working **in this repository**. The MVP definition lives in
> [`.ai/features/claude-brains-mvp/spec.md`](.ai/features/claude-brains-mvp/spec.md)
> and its task list in [`tasks.md`](.ai/features/claude-brains-mvp/tasks.md).

## What this repository is

`claude-brains` is the shared catalog of skills, role definitions and project
templates built around Claude Code. It succeeds `agent-brains` (frozen, tag
`pi-final`, last commit `cd1a03b`), which was built around the Pi harness.
Claude Code is the primary harness; Codex and OpenCode are secondary and only
receive skill links through an optional installer target.

Status: pre-MVP. Until the migration task (T1) is complete, the live global
links still point to `agent-brains`.

## Fact ownership

| Fact | Owner |
|---|---|
| MVP scope, decisions, acceptance criteria | `.ai/features/claude-brains-mvp/spec.md` |
| Task order and verification | `.ai/features/claude-brains-mvp/tasks.md` |
| Interview record behind the spec | `.ai/features/claude-brains-mvp/grill-checkpoint.md` |
| Stable repository policy | this file |
| Skill provenance (upstream skills) | `skills-lock.json` |
| Skill licences | the LICENSE file inside each skill folder; repo content: root `LICENSE` (MIT) |

## Stable directives

- Skills are edited **here**, never through project symlinks or global links.
  A skill with `metadata.management: local` in its frontmatter is locally
  authoritative; lock-managed skills update only through the reviewed
  `npx skills update <name>` flow, one skill at a time.
- Catalog edits are cross-project changes: global links are live, so a change
  reaches every consumer on its next session.
- Consumer repositories are migrated **one at a time**. Never bulk-edit
  consumer `.ai`, `.agents` or `.claude` content from here, and remove only
  links whose resolved destination is inside the repository that owns them.
- `~/dev/agent-brains` is read-only history. Do not edit it; it is the recovery
  path until the migration closes.
- Global configuration (`~/.claude/CLAUDE.md`, `~/.claude/settings.json`,
  anything under `~/.claude` that is not an installer-managed link) is changed
  only with the user's explicit approval, after showing the exact diff.
- The private consumer inventory (project names, local paths, recovery notes)
  stays out of this repository. The repository may become public later:
  references to `agent-brains` are allowed only while the migration is open and
  are removed by task T6 before publication.
- Do not copy Pi engine code, Pi workflow commands or OpenCode adapters into
  this repository.
- Repository documentation, code comments and commit messages are written in
  English. Commits use Conventional Commits:
  `<type>[optional scope][optional !]: <description>`.
- Do not commit or push unless the user asks; the user reviews first.

## Roles

Role definitions live in `agents/`: `planner`, `developer-laravel`,
`developer-astro`, `developer-nextjs` and `reviewer`. Each file's `skills:`
list is the **single source of truth** for that role's skill set (`profiles/`
is reference only). Findings behind the design are in
[`research.md`](.ai/features/claude-brains-mvp/research.md): `skills:` injects
skill bodies only when the role runs as a delegated subagent, and
`tools: Skill(name)` neither hides nor blocks skills. The installer therefore
links the role files into `~/.claude/agents/` and writes `~/.claude-brains/roles/<role>.settings.json`, which switches off every
other catalog skill (`skillOverrides`). Start a role as the whole session with
`claude --agent <role> --settings ~/.claude-brains/roles/<role>.settings.json`.
Skills outside the catalog (built-ins, plugins, `diagnose`) stay visible.

OpenCode: `opencode/agents/*.md` are generated from `agents/` with
`node scripts/generate-opencode-agents.mjs` (a test fails when they drift;
never edit them by hand). They become agents selectable with Shift+Tab with skills limited
through `permissions`. The installer links them only with
`--with-opencode-agents` (off by default).

They work two ways: the user starts one directly, or the main
session delegates to it on request. When asked to handle development and then
review:

1. Run the developer role first, then the reviewer in a fresh context, one at a
   time, never in parallel.
2. The developer and reviewer receive the approved spec and tasks by path, not
   the planning conversation.
3. The reviewer reports findings and never fixes code; fixing is a separate
   step after the review returns.

Delegating work to Codex or OpenCode from Claude Code is not part of the MVP.

## Subagents

Use none, or a single one, per task unless the work is genuinely parallel. The
user is on a limited subscription: avoid fan-out. Give each subagent a narrow
scope (relevant files or the diff), not the full conversation.

## Verification

- Installer and catalog changes: `npm test` (runs `node --test`) and
  `bash -n` on shell scripts.
- Documentation-only changes: check links and references, and run
  `git diff --check`.
- Verify before claiming completion: report the actual command output, and say
  plainly what was not run.
