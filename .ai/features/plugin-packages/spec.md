# Spec — Plugin packages next to the installer

Status: approved 2026-12-28. Tasks: [tasks.md](tasks.md).

## Goal

Let other people install only the skills they want, as Claude Code plugins,
without cloning the repository. Keep the maintainer's way of working unchanged:
live links, exact skill sets per role, Codex and OpenCode support. Replace the
separate `extra/` folder with one catalog where some skills are optional.

## Behavior

### Plugin marketplace

The repository is a plugin marketplace named `claude-brains`. After
`claude plugin marketplace add falconandrea/claude-brains`, a user installs one
or more packages:

| Package | Skills | Roles | Depends on |
|---|---|---|---|
| `core` | profile `common`, plus `security-reviewer` | `planner`, `reviewer` | none |
| `design` | profiles `frontend-core`, `frontend-design`, `frontend-motion`, `frontend-qa` | none | none |
| `postgres` | `supabase-postgres-best-practices` | none | none |
| `laravel` | `laravel` | `developer-laravel` | `core`, `design` |
| `astro` | `astro`, `astro-framework` | `developer-astro` | `core`, `design` |
| `nextjs` | the skills of profile `nextjs`, except the `postgres` one | `developer-nextjs` | `core`, `design`, `postgres` |
| `node` | `nodejs-backend-patterns`, `api-designer`, `typescript-expert` | `developer-node` | `core`, `postgres` |
| `optional` | profile `optional` | none | none |

Names become `/core:handoff` and `laravel:developer-laravel`. Claude Code
installs the dependencies by itself.

### Optional skills

- `cloudflare-workers-migration`, `humanizer`, `test-review` and
  `update-skills` move from `extra/skills/` to `.agents/skills/` and are listed
  in `profiles/optional.list`. `extra/` is removed.
- The installer skips them by default. `--with-optional <name>` (repeatable)
  links one, in preview and in `--apply`.
- Later `--apply` runs keep an optional skill already linked, without the flag.
- To drop one, the user deletes its link; the next `--apply` drops the
  manifest entry. `--rollback` removes optional links like the others.

### Codex and OpenCode

The installer keeps serving both, as today. Codex can also read the same
marketplace, but it does not install dependencies: the README says to add them
by hand.

## Boundaries

Not covered:
- moving the maintainer's machine to plugins;
- exact per-skill isolation for plugin users (see Constraints);
- per-project stack skills, and installing the catalog by profile;
- publishing in the official Claude Code or Codex directories;
- role support in Codex.

## Constraints

Checked on 2026-12-28 with Claude Code 2.1.358 and codex-cli 0.179.0, using
throwaway plugins in isolated configurations:

- `skillOverrides` does not hide skills of marketplace plugins (documented and
  observed), so role settings files cannot isolate them. `enabledPlugins` in a
  `--settings` file hides whole plugins only.
- A role in one plugin preloads a skill of another plugin by its plain name, so
  the role files need no change.
- With `source: "./"`, Claude Code always scans a root `agents/` folder: every
  package received every role, even with an explicit `agents` list. With the
  roles in a folder of another name, only the listed ones load.
- Codex shows only the skills an entry lists, and skips `dependencies`.
- Global links are live: the role folder rename breaks the installed role links
  until the installer runs again.

## Edge cases

- Unknown or non-optional name after `--with-optional`: error, exit code 2, no
  change.
- An optional name already taken at the destination: reported as a conflict,
  never overwritten.
- An install made before the role folder rename: `--apply` and `--rollback`
  stop, change nothing and point to the upgrade steps in the README.
- Plugins and installer used on the same machine: skills may appear twice. The
  README says to choose one.

## Decisions

- **D1 — Both ways, one source.** The maintainer mostly works through roles,
  delegated or as whole sessions; plugins alone would lose exact isolation,
  while the installer alone forces everything on other users.
- **D2 — `agents/` becomes `roles/`.** Needed so that each package carries only
  its roles. `opencode/agents/` keeps its name.
- **D3 — Packages are defined once** in `packages.json`, by profile, single
  skills, roles and dependencies. `.claude-plugin/marketplace.json` is
  generated from it, and a test fails when they drift.
- **D4 — Each skill belongs to exactly one package**, so nothing is listed
  twice. This is why `postgres` is separate.
- **D5 — Package versions come from `package.json`.** Plugin users move at
  releases, not at every commit.
- **D6 — No removal flag.** Deleting the link is enough, and the installer
  keeps its rule of never deleting links during `--apply`.
- **D7 — Breaking change**, released as a minor version when the user asks.

## Acceptance criteria

- **AC-1** In an isolated configuration, installing `laravel` also installs
  `core` and `design`, and the session lists only their skills and the roles
  `planner`, `reviewer` and `developer-laravel`.
- **AC-2** `developer-laravel`, delegated from a session with that install,
  receives the text of all five of its skills.
- **AC-3** Every catalog skill is in exactly one package, and every role finds
  its skills in its package or that package's dependencies; a test enforces it.
- **AC-4** The generated marketplace matches the generator's output (test) and
  `claude plugin validate .` passes.
- **AC-5** A default `--apply` on an empty home links the same 51 skills and 6
  roles as today, and no optional skill.
- **AC-6** `--with-optional humanizer` links it; a later plain `--apply` keeps
  it; `--rollback` removes it.
- **AC-7** Each role settings file switches off every catalog skill the role
  does not list, optional ones included.
- **AC-8** An install made before the rename gets the upgrade steps and no
  change on disk.
- **AC-9** `extra/` is gone and no file outside `.ai/` history refers to it,
  except the upgrade note in the README, which tells users what to do with
  links they made to it by hand.
- **AC-10** In an isolated Codex configuration, adding `core` shows only the
  `core` skills.
- **AC-11** The README explains both ways, when to use each, the Codex steps,
  the optional skills and the upgrade.

## Residual assumptions

- Package names are the short ones in the table.
- `update-skills` and `test-review` become manual
  (`disable-model-invocation: true`): both are meant for explicit use.
- Every package downloads the whole repository into the plugin cache; the size
  is acceptable.
- Skill texts keep naming other skills without the package prefix.
