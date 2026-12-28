# Tasks — Plugin packages next to the installer

Spec: [spec.md](spec.md). Status: approved 2026-12-28. Commit and push
only when the user asks.

Order: T1 and T2 change the same installer, so run them in order. T3 after T2.
T4 after T3. T5 after T4. All checks run in a shell-capable session, against
isolated home directories, never the real one, until T5.

Do T1 to T4 on a branch in a separate git worktree, not in the main checkout:
the global links point there, so renaming `agents/` in it breaks the installed
roles at once. The branch reaches the main checkout only during T5.

## T1 — Move the role files to `roles/`

Status: done 2026-12-28, on `feat/plugin-packages`

Rename `agents/` to `roles/` and update everything that reads it: installer,
catalog module, OpenCode generator, tests and repository docs. An install made
before the rename gets a message that names the upgrade steps and changes
nothing on disk.

- Affected areas: `agents/`, `install-global-skills.sh`, `scripts/`, `tests/`,
  `AGENTS.md`, `README.md`.
- Verification: `npm test`, `bash -n install-global-skills.sh`, and a new
  installer test that starts from an old-style manifest.
- Satisfies: AC-8, D2.

## T2 — Merge `extra/` into the catalog as optional skills

Status: done 2026-12-28, on `feat/plugin-packages`. After T1.

Move the four skills, add `profiles/optional.list`, make `update-skills` and
`test-review` manual, and add `--with-optional <name>` to the installer
(preview, apply, usage text). Fix every path that names `extra/`, including the
scripts inside `update-skills`, the notices and the upstream checker. The README
catalog marks the optional skills.

- Affected areas: `extra/`, `.agents/skills/`, `profiles/`,
  `install-global-skills.sh`, `scripts/`, `tests/`, `README.md`,
  `THIRD_PARTY_NOTICES.md`.
- Verification: `npm test`, with installer tests for the default run, adding,
  keeping, dropping, rollback, a conflict and a wrong name; a text search finds
  no reference to `extra/` outside `.ai/`.
- Satisfies: AC-5, AC-6, AC-7, AC-9.

## T3 — Generate the marketplace

Status: done 2026-12-28, on `feat/plugin-packages`. After T2.

Add `packages.json` and the generator for `.claude-plugin/marketplace.json`.
Add tests for drift, one package per skill, and role skills reachable through
the package or its dependencies.

- Affected areas: `packages.json`, `.claude-plugin/`, `scripts/`, `tests/`.
- Verification: `npm test`, `claude plugin validate .`.
- Satisfies: AC-3, AC-4, D3, D4, D5.

## T4 — Try the packages for real, then document them

Status: done 2026-12-28, on `feat/plugin-packages`. After T3.

From the local checkout, with isolated configurations, install `laravel` in
Claude Code and `core` in Codex, and compare the listed skills and roles with
the spec. Run one short delegated `developer-laravel` session to check the
preloaded skills; it spends a small amount of the subscription. Then write the
README sections, and add the marketplace step to the release steps in
`AGENTS.md`, together with the new fact owners.

- Affected areas: `README.md`, `AGENTS.md`.
- Verification: the recorded command output for AC-1, AC-2 and AC-10;
  `npm test`; `git diff --check`; links checked.
- Satisfies: AC-1, AC-2, AC-10, AC-11.

Recorded results (Claude Code 2.1.358, codex-cli 0.179.0, isolated homes):

- AC-1: `claude plugin install laravel@claude-brains` printed "(+ 2
  dependencies: design, core)". The session's init event listed the plugin
  roles `core:planner`, `core:reviewer`, `laravel:developer-laravel` and 38
  plugin skills: 28 `core`, 9 `design`, 1 `laravel`.
- AC-2: checked without a login, so not with a real model. Claude Code ran
  against a local stand-in for the API that ordered the delegation and saved
  the requests. The `developer-laravel` request held the full text of all five
  skills.
- AC-10: `codex debug prompt-input` after `codex plugin add core@claude-brains`
  listed 23 skills, all from `core`. The other five of the package set
  `allow_implicit_invocation: false`, so Codex keeps them out of the prompt.
- The README upgrade steps, from v0.5.0 to this branch in a temporary clone and
  home, ended with `RESULT: COMPLETE` and a clean `--doctor`.

## T5 — Upgrade the maintainer's machine

Status: done 2026-12-28. After T4, only with the user's explicit approval.

Run `--rollback` with the current installer before the branch is merged into
the main checkout, then merge and run `--apply` from there. Follow the README
upgrade steps on the real home, with the Codex and OpenCode
options in use today. Update the backlog entry and `progress.md`.

- Affected areas: the installer-managed links and files in the home directory;
  `.ai/backlog.md`, `.ai/memory/progress.md`.
- Verification: `--apply` ends with `RESULT: COMPLETE`, `--doctor` finds no
  issue, and the user starts one role session to confirm nothing changed.
- Satisfies: AC-5, AC-7 on the real install.

Recorded results (2026-12-28, real home, from `97e99d5` to `ebb2317`):

- Before the upgrade, SIGHUP during `--apply` was fixed: it now undoes the
  links like INT and TERM and exits with 129. `npm test`: 89 passed.
- `--rollback` with the old installer: 114 removed, 0 preserved, no link to
  this repository left. Then a fast-forward merge into the local `main`.
- `--apply --with-agents-skills --with-opencode-agents`: 114 linked,
  `RESULT: COMPLETE`. `--doctor` with the same options found no issue.
- The 114 link paths are the same as before, none broken; the six Claude Code
  roles point to `roles/` and no optional skill is linked. Each of the six role
  settings files switches off every catalog skill the role does not list,
  the four optional ones included.

- One short `reviewer` session, run by the agent with the user's go-ahead, not by
  the user: of the catalog it listed only the role's three skills.
- From GitHub, in isolated configurations: `laravel` installed with `core` and
  `design` in Claude Code, `core` in Codex. Released in `v0.6.0`.
