# Tasks — claude-brains MVP

Spec: [spec.md](spec.md). Status: T1.1, T1.2 and T2 done (2026-12-05); T1.3 done (2026-12-06); T1.5 done (2026-12-06);
the rest is open. Commit and push only when the user asks.

Order: T1 first. T2 depends on T1.1 and should finish before T1.3. T3 can run
in parallel with T1.1–T1.2. T4 depends on T3. T5 depends on T1.3.

## T1 — Migration from the earlier catalog

Goal: claude-brains becomes the live source for global links, with no link left
into the old checkout.

- T1.1 Copy the catalog from the final tag of the earlier catalog, read-only
  on the old repo (for example `git archive` of the listed paths, so
  `node_modules` and the Pi engine are not copied): `.agents/skills/` and
  `.agents/AGENTS.md` (not `.agents/workflows/`), `extra/skills/`,
  `profiles/`, `skills-lock.json`, `update-upstream-skills.sh`, `templates/`.
  Add the root `LICENSE` (MIT). Verify AC-1 with a hash comparison and report
  each difference.
- T1.2 Write the new installer and port the tests (D8): Claude Code target by
  default, optional Codex/OpenCode skill-link target, preview, `--apply`,
  `--doctor`, `--rollback`, `--home DIR` for fixtures. Add a minimal
  `package.json` (`"type": "module"`, `test` script). Verify AC-2 on a fixture
  home, then run the preview on the real home (read-only) and review it.
- T1.1, T1.2: done. T1.3: done 2026-12-06 (new `--apply --with-agents-skills`
  COMPLETE, doctor clean, no link into the old checkout).
- T1.3 Cutover, only with the user's go-ahead and with no other Claude Code,
  Codex or OpenCode session open:
  1. Save a copy of the old global manifest outside the
     repository.
  2. Run the old `./install-global-skills.sh --doctor`, then the old
     `./install-global-skills.sh --rollback` (the mode exists: it is in the
     script's usage text; confirm in its output that it removed only recorded
     links).
  3. Run the new installer `--apply --with-agents-skills` (the old rollback
     also removed the `~/.agents/skills` links); it must end COMPLETE.
  4. Run the new `--doctor`. Verify AC-3.
  The old repo stays as the recovery path: if the new `--apply` is INCOMPLETE,
  fix the cause and rerun; if needed, the old `--apply` restores the old state.
- T1.4 Consumer projects, one at a time, each with explicit go-ahead. For each:
  check that skills are discovered, fix references to the earlier catalog in
  `AGENTS.md` and `CLAUDE.md`, and run the OLD `unlink.sh` only where links
  into the old checkout remain. Keep a per-project record. Never bulk-edit.
  The inventory comes from the private file in the old repo and is not copied
  here. Verify AC-6.
  Progress 2026-12-06: partially done. Consumers with live links or live
  instructions were migrated except those the user postponed or excluded;
  the remaining consumers are tracked outside this repository. Changes are
  left staged and uncommitted in each project. Consumer text uses neutral
  wording ("global skill catalog installed on each machine") and names neither
  the old nor this repository while this one is private. T1.6 stays blocked
  until no consumer still links into the old checkout.
  Later (after T4): adopt the catalog in new projects that have no setup yet;
  the MVP has no `setup-project` command, so decide then whether one is needed
  (T4 already says to ask before adding it).
  Progress 2026-12-07: the last consumer with links into the old checkout was
  unlinked with the old `unlink.sh`; no link into it remains under the home or
  the projects. Two existing projects adopted the catalog by hand: global
  skills need no project links, and Claude Code reads `AGENTS.md` directly
  when no `CLAUDE.md` exists (research Q4), so adoption was only an `AGENTS.md`
  edit (workflow skill names: `/feature` -> `/spec-and-tasks`, `diagnose` ->
  `diagnosing-bugs`; neutral shared-skills wording). Consumers that cited the
  renamed `simplify`/`code-review` skills were updated. Decision: no
  `setup-project` command; `setup` covers greenfield projects. T1.4 is closed
  apart from consumers the user excluded.
- T1.5 Propose the change to `~/.claude/CLAUDE.md`, section "Skills and
  workflows": point to this repository and its installer. Show the exact
  diff and wait for explicit approval; do not edit the file before. Verify AC-7.
  Done 2026-12-06: diff shown, approved and applied; no reference to the earlier catalog left in
  `~/.claude/CLAUDE.md`.
- T1.6 First adapt `extra/skills/update-skills`, which still calls `setup.sh`
  (not ported, D11): replace that check with the new installer's `--doctor`
  on a fixture home. Then check `npx skills update <name>` from the new repo on one lock-managed
  skill with a clean working tree (AC-4). Only then is the migration closed
  and the old repo safe to archive (the user archives it on GitHub).
  Done 2026-12-06: `update-skills` now uses the installer `--doctor` on a fixture
  home; AC-4 checked on `better-auth-best-practices` (since removed; the update rewrites the
  whole lockfile, so `restore-lock.mjs` restores it and keeps only that entry).
  The old repo was archived on GitHub by the user.

## T2 — Remove Pi references from the copied skills

Goal: AC-5. Done: 11 files edited, structural test added; the diff
against the earlier catalog is the difference between the copy commit and the T2 commit.

- Start from the hits found in the earlier catalog: `spec-and-tasks` (description
  cites Pi's `/feature`), `setup`, `code-review`, `tdd`, `to-spec`,
  `to-tickets`, `grill-with-docs` (including `evals/README.md`), `nextjs`,
  `astro`, `laravel`, `volt-development`, `pest-testing`, `context-audit`
  (including its script), `improve-codebase-architecture`, `extra/skills/*`
  (`humanizer`, `update-skills`, `ponytail-review`) and `templates/`.
- Classify each hit as a real Pi reference or a false positive (for example the
  `ui-ux-pro-max` data files, or "pi" as a word). Edit only real references,
  and list the false positives that stay.
- Add a structural test in `repo.test.ts` that fails on Pi runtime references.
- Edits go through this repository only. The result is a reviewable diff;
  skills that are lock-managed get the edit recorded so that the next
  `npx skills update` is reapplied deliberately.

## T3 — Verify unchecked facts (research)

Done 2026-12-06: see `research.md` (includes the live `claude --agent` test).

Goal: AC-8. Brief, primary sources only (official Claude Code, OpenCode and
Codex documentation). Output: `.ai/features/claude-brains-mvp/research.md`,
each fact marked verified or unverified. Use one agent at most.

Claude Code:
- Can a subagent definition preload a list of skills, and is the skill content
  injected or only listed?
- Does `claude --agent <name>` start a whole session as that agent?
- Can global skills be hidden or disabled per project (for example in
  `settings.json`)?
- Does Claude Code read `AGENTS.md` directly (and which versions and settings),
  or is `CLAUDE.md` with `@AGENTS.md` still needed?
- Where do user-level agents live, and how are name conflicts resolved?

OpenCode (and Codex where the Codex/OpenCode target depends on it):
- Subagents: how they are defined and invoked.
- Hooks: whether they exist, and how they are configured.
- Skills: discovery paths and whether `~/.agents/skills` is read, as the old
  README states. Observed 2026-12-06 after the cutover: with the 67 links in
  `~/.agents/skills`, typing `/spec` or `$spec` in OpenCode shows no skill
  (Codex does show `$spec-and-tasks`). Find out whether OpenCode lists skills
  through slash/`$` completion at all, or only through its skill tool, and
  which directories it scans.
- The exact list of claims to check is taken from the old README and migration
  plan, plus the user's own list at the start of the task.

## T4 — Role definitions (done 2026-12-07)

Progress 2026-12-06 (commit 3a1ad1a, not pushed): done for Claude Code and
OpenCode, applied to the real home with
`--apply --with-agents-skills --with-opencode-agents` (doctor clean).
- Roles: five files in `agents/`; the installer links them into
  `~/.claude/agents/` and writes `~/.claude-brains/roles/<role>.settings.json`
  (`skillOverrides: off` for every other catalog skill). `npm test` 39/39.
- Probes (haiku, `claude -p --agent`): symlinked agent files are discovered;
  `tools: Skill(name)` does not restrict listing or invocation;
  `--settings` with `skillOverrides` hides skills; `permissions.deny` does not
  hide them (invocation block untested).
- AC-9, Claude Code: verified in print mode for `reviewer` and
  `developer-laravel`, and interactively for `reviewer` (only its three catalog
  skills listed; built-ins and plugins stay visible).
- OpenCode (2.4.3 probes): symlinked agent files load, Claude-only keys are
  ignored, a string `tools:` drops the agent, `permissions` lists are read (last
  match wins). `scripts/generate-opencode-agents.mjs` writes `opencode/agents/`
  (a test guards drift); flag `--with-opencode-agents`, off by default.
- OpenCode live: roles show in `/agents`; Tab did not cycle. Source says Tab
  cycles every non-subagent, non-hidden agent, so likely the TUI was open
  before `--apply`; retry after a restart.
- Closed 2026-12-07: AC-9 in print mode (haiku) for `planner`,
  `developer-astro` and `developer-nextjs`: each lists exactly its catalog
  skills plus built-ins and plugins. `permissions.deny: ["Skill(x)"]` blocks
  invocation ("Skill execution blocked by permission rules") but does not hide
  the skill. OpenCode (`opencode run --agent reviewer`, free model): skill
  tool lists only the three reviewer skills; no write/edit tool is exposed.
  Known limit, both harnesses: the reviewer keeps shell access (needed for
  tests and git), so it can still write files through the shell.
- OpenCode live: confirmed by the user 2026-12-07; roles cycle with Shift+Tab
  (not Tab) in OpenCode 2.4.3.

Depends on T3. Goal: AC-9.

- Define `planner`, `developer-laravel`, `developer-astro`,
  `developer-nextjs` and `reviewer` as agent files in `agents/`, each with the
  skill set that T3 shows can be loaded. Reuse the old profiles as a starting
  list. Decide how the old workflow skills (`laravel`, `nextjs`, `astro`,
  `spec-and-tasks`) relate to the roles.
- Extend the installer to link the role files, with tests.
- Add an optional OpenCode target to the installer (flag, off by default),
  based on the T3 findings: skill links in the path OpenCode really scans, and
  the role files as OpenCode agents (the Tab-selectable laravel/astro/nextjs
  agents lost at the T1.3 cutover, see D1, which excluded the old adapters).
  Needs a spec update to D1 first, with the user's approval.
- If T3 shows roles cannot load the right skills, propose a `setup-project`
  command and ask before adding it.
- Verify in a real session that each role shows only its own skills.

## T5 — Overlap audit with Claude Code built-ins (done 2026-12-07)

Done 2026-12-07: table in [overlap-audit.md](overlap-audit.md). The two
skills that shadowed bundled ones were renamed with the user's approval:
`simplify` -> `cleanup`, `code-review` -> `review-codebase`. Apply does not
prune obsolete links, so the real home needs `--rollback` then `--apply`
(tested on a fixture home).

Depends on T1.3. Goal: AC-10.

- List catalog skills that overlap with or shadow Claude Code built-ins and
  bundled skills (for example `simplify`, `code-review`, security review,
  `init`).
- Output: a table with the skill, the overlapping built-in, the observed
  behavior and a proposed action (keep, rename, drop). No deletion or rename
  without the user's approval.

## T6 — Pre-publication scrub (only if the repository is made public)

Depends on T1.6 (migration closed) and on the user's decision to publish.

Progress 2026-12-08 (partial, done ahead of any decision to publish):
- Done: `.tokensave/` ignored; references to the earlier catalog and local
  paths generalized; tree searched for project names (none, also in history);
  `THIRD_PARTY_NOTICES.md` lists source, licence and holder for each
  third-party skill (52 verified upstream origins).
- Decided by the user: existing git history stays as pushed.
- Done 2026-12-08: removed `better-auth-best-practices` (no licence upstream)
  and `pagespeed-optimizer` (source not found; an alternative will be sought
  later) from the catalog, lock, profiles and `update-upstream-skills.sh`.
- Decided by the user: `react-doctor` stays under its Modified MIT licence
  (text in `THIRD_PARTY_NOTICES.md`).
- Done 2026-12-08: replaced `next-best-practices` (no licence upstream,
  removed upstream) with `next-performance` and `next-bundle-optimizer` from
  `vercel/next.js` (MIT); note N1 was dropped, the new skills are in the
  lock, `update-upstream-skills.sh`, the profiles and `developer-nextjs`.
- `long-horizon-brief` is treated as the user's own work.

- Remove or generalize references to the earlier catalog (and to the frozen tag and
  commit) from `AGENTS.md`, `spec.md`, `tasks.md` and
  `grill-checkpoint.md`. The migration tasks T1.1–T1.6 are history by then:
  archive or delete them rather than leaving instructions that point to a
  private path.
- Search the whole tree for personal details: local absolute paths, usernames,
  project names, the consumer inventory, and the old private file name.
- Check upstream licences and attributions are intact (AC-1, `LICENSE`).
- Decide what happens to existing git history (author identity, earlier
  commits) before the first push to a public remote.
- Add `.tokensave/` to `.gitignore` if not already ignored.
- The user reviews the result before the repository is made public.
