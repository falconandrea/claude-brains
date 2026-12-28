# AGENTS.md — claude-brains repository directives

> Stable policy for working **in this repository**. The MVP definition lives in
> [`.ai/features/claude-brains-mvp/spec.md`](.ai/features/claude-brains-mvp/spec.md)
> and its task list in [`tasks.md`](.ai/features/claude-brains-mvp/tasks.md).

## What this repository is

`claude-brains` is the shared catalog of skills, role definitions and project
templates built around Claude Code. It succeeds an earlier catalog built
around the Pi harness. Claude Code is the primary harness; Codex and OpenCode
are secondary and only receive skill links through an optional installer
target.

Status: the migration from the earlier catalog (T1) is closed; the live global
links point to this repository.

## Fact ownership

| Fact | Owner |
|---|---|
| MVP scope, decisions, acceptance criteria | `.ai/features/claude-brains-mvp/spec.md` |
| Task order and verification | `.ai/features/claude-brains-mvp/tasks.md` |
| Interview record behind the spec | `.ai/features/claude-brains-mvp/grill-checkpoint.md` |
| Stable repository policy | this file |
| Current status and what is waiting | `.ai/memory/progress.md` |
| Plugin packages (skills, roles, dependencies) | `packages.json`; `.claude-plugin/marketplace.json` is generated from it |
| Optional skills, left out by the installer | `profiles/optional.list` |
| Skill provenance (upstream skills) | `skills-lock.json` |
| Base commits of hand-copied upstream skills | `skills-upstream.json` |
| Skill licences | `THIRD_PARTY_NOTICES.md` (source, licence, holder per third-party skill); repo content: root `LICENSE` (MIT) |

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
- Global configuration (`~/.claude/CLAUDE.md`, `~/.claude/settings.json`,
  anything under `~/.claude` that is not an installer-managed link) is changed
  only with the user's explicit approval, after showing the exact diff.
- The private consumer inventory (project names, local paths, recovery notes)
  stays out of this repository. The repository may become public later: do not
  add personal details, local paths or the earlier catalog's name.
- Do not copy the earlier catalog's Pi engine code, Pi workflow commands or
  OpenCode adapters (that catalog's OpenCode plugins, which bridged its Pi
  workflow into OpenCode) into this repository. The generated role files in
  `opencode/agents/` are not adapters and are allowed.
- Repository documentation, code comments and commit messages are written in
  English. Commits use Conventional Commits:
  `<type>[optional scope][optional !]: <description>`.
- Do not commit or push unless the user asks; the user reviews first.

## Two ways to install

The catalog reaches users as live links (`install-global-skills.sh`) or as
plugin packages (the marketplace in this repository). Both read the same skill
and role files. `.claude-plugin/marketplace.json` is generated with
`node scripts/generate-marketplace.mjs`; a test fails when it drifts, and never
edit it by hand. Each skill belongs to exactly one package. Never create an
`agents/` folder in the root: Claude Code would load it into every package.

## Roles

Role definitions live in `roles/`: `planner`, `developer-laravel`,
`developer-astro`, `developer-nextjs`, `developer-node` and `reviewer`. Each file's `skills:`
list is the **single source of truth** for that role's skill set (`profiles/`
is reference only). Findings behind the design are in
[`research.md`](.ai/features/claude-brains-mvp/research.md): `skills:` injects
skill bodies only when the role runs as a delegated subagent, and
`tools: Skill(name)` neither hides nor blocks skills. The installer therefore
links the role files into `~/.claude/agents/` and writes `~/.claude-brains/roles/<role>.settings.json`, which switches off every
other catalog skill (`skillOverrides`). Start a role as the whole session with
`claude --agent <role> --settings ~/.claude-brains/roles/<role>.settings.json`.
Skills outside the catalog (built-ins, plugins, `diagnose`) stay visible.

The developer roles set `model: sonnet` and the reviewer `model: opus`; the
planner inherits the session's model. Only Claude Code reads this field: the
OpenCode generator leaves it out, and Codex receives skills, not roles.

OpenCode: `opencode/agents/*.md` are generated from `roles/` with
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

## Releases

Releases use semantic versioning with `v`-prefixed annotated tags, starting
at `v0.1.0`. Release only when the user asks.

- Minor (`0.x.0`): a skill renamed or removed, or an installer change that
  requires action from users (commits marked `!`).
- Patch (`0.x.y`): fixes and non-breaking skill updates.

Steps, on a clean `main` aligned with origin and with `npm test` passing:

1. Set `version` in `package.json` to the new version and run
   `node scripts/generate-marketplace.mjs`: plugin users receive an update only
   when the version in the marketplace changes. Then run
   `claude plugin validate .`.
2. Commit `chore(release): x.y.z`.
3. `git tag -a vx.y.z -m "vx.y.z"`, then push the commit and the tag.
4. `gh release create vx.y.z --title "vx.y.z" --notes-file <notes>`. Write the
   notes from the Conventional Commits since the previous tag
   (`git log vPREV..HEAD`), grouped into highlights and breaking changes;
   `--generate-notes` is not useful here because work lands without pull
   requests.

Never move or delete a published tag; publish a new patch release instead.
