# claude-brains

A shared catalog of skills, role definitions and project templates for
[Claude Code](https://code.claude.com/docs). One checkout feeds every project
on a machine: the installer links the catalog into `~/.claude`, so an edit
here reaches all projects on their next session.

Codex and OpenCode are supported as secondary harnesses: they can receive the
same skills and, for OpenCode, the role definitions as selectable agents.

## What is inside

| Path | Contents |
|---|---|
| `.agents/skills/` | The skill catalog. Each skill is a folder with a `SKILL.md`. |
| `agents/` | Role definitions: `planner`, `developer-laravel`, `developer-astro`, `developer-nextjs`, `developer-node`, `reviewer`. |
| `opencode/agents/` | OpenCode versions of the roles, generated from `agents/`. |
| `profiles/` | Reference lists of skills per stack (Laravel, Next.js, Astro, Node.js, frontend). |
| `templates/` | A starting `AGENTS.md` and `CLAUDE.md` for new projects. |
| `extra/skills/` | Optional skills that the installer does not link. |
| `skills-lock.json` | Provenance of the skills that track an upstream repository. |
| `THIRD_PARTY_NOTICES.md` | Source, licence and copyright holder of every third-party skill. |

## Requirements

- macOS or Linux with Bash.
- Node.js 24 (only for the tests and the OpenCode agent generator).
- `npx skills` (from [vercel-labs/skills](https://github.com/vercel-labs/skills))
  only when updating upstream skills.

## Install

Clone the repository anywhere and run the installer from the checkout. The
links point into the checkout, so keep it in place after installing.

```sh
./install-global-skills.sh            # preview: shows what would change, writes nothing
./install-global-skills.sh --apply    # link skills and roles into ~/.claude
./install-global-skills.sh --doctor   # check the installation
./install-global-skills.sh --rollback # remove the links this installer created
```

Optional flags for `--apply`:

- `--with-agents-skills` also links the skills into `~/.agents/skills` (Codex, OpenCode).
- `--with-opencode-agents` also links the roles into `~/.config/opencode/agents`.

The installer never overwrites anything. A name that is already taken, or a
link whose skill has left the catalog, is reported and the run ends as
`INCOMPLETE` with instructions. Every link it creates is recorded in
`~/.claude-brains/manifest`, which is what `--rollback` and `--doctor` read.

## Roles

A role is a Claude Code agent with its own instructions and a fixed set of
skills: the `skills:` list in `agents/<role>.md` is the single source of truth
for that set.

Run a role as the whole session:

```sh
claude --agent developer-nextjs --settings ~/.claude-brains/roles/developer-nextjs.settings.json
```

The settings file is written by the installer. It switches off every catalog
skill the role does not list, so the session only sees the skills it needs.
Skills from outside the catalog (built-ins, plugins) stay available.

A role can also be delegated to from a normal session when you ask for it by
name. Roles never start on their own.

## Skills

Most skills are written for this catalog. The rest come from upstream
repositories and are listed with their licence in
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

Upstream skills are refreshed in this checkout one at a time, and the diff is
reviewed before it is committed:

```sh
npx skills update <name>
git diff   # review what changed upstream
```

`npx skills update` overwrites local edits, so some updated skills need local
patches re-applied: these are documented in
[`.agents/AGENTS.md`](.agents/AGENTS.md), and the optional
`extra/skills/update-skills` skill automates the check.
`update-upstream-skills.sh` reinstalls the whole upstream subset from scratch.

Skills marked `metadata.management: local` in their frontmatter are
maintained here and are never refreshed from upstream.

## Development

```sh
npm test                                  # installer, catalog and generator tests
node scripts/generate-opencode-agents.mjs # regenerate opencode/agents/ after editing agents/
```

Repository conventions (where facts live, how changes are verified) are in
[`AGENTS.md`](AGENTS.md).

## Licence

The repository is released under the [MIT licence](LICENSE). Third-party
skills keep their own licences, listed in
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
