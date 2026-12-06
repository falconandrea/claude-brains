# Tasks — claude-brains MVP

Spec: [spec.md](spec.md). Status: T1.1, T1.2 and T2 done (2026-12-05); T1.3 done (2026-12-06); T1.5 done (2026-12-06);
the rest is open. Commit and push only when the user asks.

Order: T1 first. T2 depends on T1.1 and should finish before T1.3. T3 can run
in parallel with T1.1–T1.2. T4 depends on T3. T5 depends on T1.3.

## T1 — Migration from agent-brains

Goal: claude-brains becomes the live source for global links, with no link left
into the old checkout.

- T1.1 Copy the catalog from tag `pi-final` of `~/dev/agent-brains`, read-only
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
  1. Save a copy of `~/.agents/.agent-brains-global-manifest` outside the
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
  check that skills are discovered, fix references to `agent-brains` in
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
- T1.5 Propose the change to `~/.claude/CLAUDE.md`, section "Skills and
  workflows": point to `~/dev/claude-brains` and its installer. Show the exact
  diff and wait for explicit approval; do not edit the file before. Verify AC-7.
  Done 2026-12-06: diff shown, approved and applied; no `agent-brains` left in
  `~/.claude/CLAUDE.md`.
- T1.6 First adapt `extra/skills/update-skills`, which still calls `setup.sh`
  (not ported, D11): replace that check with the new installer's `--doctor`
  on a fixture home. Then check `npx skills update <name>` from the new repo on one lock-managed
  skill with a clean working tree (AC-4). Only then is the migration closed
  and the old repo safe to archive (the user archives it on GitHub).
  Done 2026-12-06: `update-skills` now uses the installer `--doctor` on a fixture
  home; AC-4 checked on `better-auth-best-practices` (the update rewrites the
  whole lockfile, so `restore-lock.mjs` restores it and keeps only that entry).
  The old repo was archived on GitHub by the user.

## T2 — Remove Pi references from the copied skills

Goal: AC-5. Done: 11 files edited, structural test added; the diff against
`pi-final` is the difference between the copy commit and the T2 commit.

- Start from the hits found in `agent-brains`: `spec-and-tasks` (description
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

## T4 — Role definitions

Progress 2026-12-06 (uncommitted): five role files in `agents/`, installer
links them into `~/.claude/agents/` and generates per-role settings, tests added
(`npm test` 37/37). Probes (haiku, `claude -p --agent`): symlinked agent files
are discovered; `tools: Skill(name)` does not restrict listing or invocation;
`--settings` with `skillOverrides: off` hides skills; `permissions.deny` does
not hide them. Applied on the real home 2026-12-06 (`--apply --with-agents-skills`, doctor clean).
AC-9 print-mode verified for `reviewer` and `developer-laravel` (`claude -p
--agent <role> --settings ...`, init event: catalog skills visible equal the
role list, reviewer has no Edit/Write/NotebookEdit; non-catalog built-ins and
plugins stay visible). OpenCode target implemented (uncommitted): probes on 2.4.3 showed symlinked
agent files load, Claude-only keys (`skills`, `disallowedTools`) are ignored, a
string `tools:` makes the agent be dropped, and `permissions` lists are read
(last match wins). `scripts/generate-opencode-agents.mjs` writes
`opencode/agents/`; installer flag `--with-opencode-agents`; `npm test` 39/39.
Not yet applied to the real home; live OpenCode session check (Tab list, skills
shown, reviewer cannot edit) is open. Open:
interactive AC-9 check in a real TTY (the user will try it next, after `--apply`:
start each role with `claude --agent <role> --settings ...` and confirm only its
skills are listed), the OpenCode target (D1 amendment approved 2026-12-06; generated variants
live in the repo and are symlinked behind an off-by-default flag, pending
probes of symlinked agent files, Claude-only frontmatter and `permissions`), and `permissions.deny` as an invocation block
(untested).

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

## T5 — Overlap audit with Claude Code built-ins

Depends on T1.3. Goal: AC-10.

- List catalog skills that overlap with or shadow Claude Code built-ins and
  bundled skills (for example `simplify`, `code-review`, security review,
  `init`).
- Output: a table with the skill, the overlapping built-in, the observed
  behavior and a proposed action (keep, rename, drop). No deletion or rename
  without the user's approval.

## T6 — Pre-publication scrub (only if the repository is made public)

Depends on T1.6 (migration closed) and on the user's decision to publish.

- Remove or generalize references to `agent-brains` (and to the frozen tag and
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
