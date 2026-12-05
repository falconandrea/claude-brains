# Grill checkpoint — claude-brains MVP

## Scope
Define the MVP spec of `claude-brains`, the successor of `~/dev/agent-brains`
(frozen, tag `pi-final`, last commit `cd1a03b`): a shared catalog of skills,
profiles and project templates built around Claude Code.
Outputs (only after explicit approval): `AGENTS.md`, `CLAUDE.md`, spec.
Non-goals: no implementation, no commit/push, no edits to the old repo
(read-only), no edits to `~/.claude/CLAUDE.md` without explicit approval.
The spec must open with a migration task (copy catalog, own installer, roll back
old links, re-run consumers one by one, propose global CLAUDE.md edit), plus a
task to strip Pi references and a task to verify unchecked facts about OpenCode
subagents, hooks and skills.

## Known facts
- [verified] New repo is empty; only untracked `.tokensave/` (git status).
- [verified] Old catalog: 67 skills in `.agents/skills/`, 5 manual extras in
  `extra/skills/` (humanizer, ponytail-review, solution-capture, test-review,
  update-skills), 13 profiles in `profiles/*.list` (`@include` syntax),
  `skills-lock.json` (version 1, source + skillPath + computedHash), 14 skills
  with `metadata.management: local`. (`~/dev/agent-brains`)
- [verified] Licenses sit inside skill folders (LICENSE / LICENSE.txt /
  LICENSE.obra in 14 skills); no root-level license/provenance file.
- [verified] Old installer `install-global-skills.sh` has `--apply`,
  `--rollback`, `--doctor`, preview by default, `--update-upstream`
  (compat). Rollback removes only recorded links still pointing into the old
  checkout. (`install-global-skills.sh:24-49`)
- [verified] Manifest `~/.agents/.agent-brains-global-manifest` has 142 entries:
  67 `.agents/skills/*` (Codex/OpenCode), 67 `.claude/skills/*` (Claude Code),
  8 `.config/opencode/*` (1 command + 7 agents). Rollback is all-or-nothing per
  manifest: it would also remove the Codex/OpenCode links and adapters.
- [verified] `~/.claude/skills` holds the 67 links plus `.trash/` and `synced/`.
- [verified] Pi references to strip exist in 20+ files under `.agents/skills`,
  `extra/skills` and `templates` (e.g. `spec-and-tasks` description cites Pi
  `/feature`; `setup`, `code-review`, `tdd`, `to-spec`, `to-tickets`,
  `grill-with-docs`, `nextjs`, `astro`, `laravel`, `context-audit`, templates).
  Some hits are false positives (ui-ux-pro-max CSVs, "pi" as a word).
- [verified] Old `setup.sh`/`scaffold.sh`/`unlink.sh` handle project-local links
  and `.ai` template copies; consumers are tracked in the private
  `PERSONAL_PROJECTS.local.md` (not to be copied into a public repo).
- [verified] Old repo conventions: `.ai/memory/progress.md` as volatile status,
  `AGENTS.md` for stable policy, `CLAUDE.md` importing `@AGENTS.md`, English docs.

## Open decisions
- [DECIDED] D1: Claude Code main, Codex/OpenCode as optional skill-link target (B).
- [DECIDED] D2: Rollback old first, then apply new (A).
- [DECIDED] D3: Symlink installer from a stable checkout (A).
- [DECIDED] D4: Profiles become role/stack skill sets; mechanism = research task.
- [DECIDED] D5: Roles usable directly or delegated; orchestration by instruction (A+B).
- [DECIDED] D6: Copy all skills + extras; overlap audit with Claude Code built-ins afterwards (A).
- [OPEN] D5: Project templates and `.ai/` layout: keep as is or change.
- [DECIDED] D7: Port lock, update script, update-skills extra, same layout (A).
- [DECIDED] D8: Port installer + repo tests, `node --test`, no deps (A).
- [DECIDED] D9: Per-skill licences + lock, root MIT LICENSE (A).
- [DERIVED] D10: Runner pilot not ported.
- [DECIDED] D11: Templates + slim scaffold, no setup.sh/unlink.sh (A).

## Assumptions
- [ASSUMED] Public repo: private consumer inventory stays out of it. Owner: user.
  Invalidated if the repo is private.

## Coverage
- [x] Old repo structure, installer modes, manifest, Pi references.
- [x] D1–D11 above (all decided or derived).
- [x] User confirmed shared understanding.
- [ ] Consumer projects list and their current link state (per-project, later).
- [ ] OpenCode facts to verify (subagents, hooks, skills) — task, not interview.

## Decision branches
### D1 — Harness scope
- Option A: Claude Code only. Simplest installer; Codex/OpenCode links are dropped.
- Option B: Claude Code first, keep Codex/OpenCode skill links as an optional installer target.
- Option C: full parity with the old repo (adapters too).
- Chosen: B. Claude Code is the main harness; Codex/OpenCode get skill links
  as an optional installer target (use case: quick tasks delegated to Codex or
  to OpenCode with DeepSeek). OpenCode command/agent adapters are out of MVP.
  Future direction, NOT MVP: Claude Code launching Codex/OpenCode via CLI for
  development or review (spec mentions it as a roadmap item only).

### D2 — Migration order (found while analysing the installer)
- Old links occupy the same 67 names in `~/.claude/skills` and `~/.agents/skills`;
  a conservative new installer treats them as foreign and skips them, so
  "install new, then rollback old" (user's steps 2→3) cannot work as is.
- Option A: rollback old first, then apply new (short window without skills).
- Option B: new installer has an explicit adopt mode replacing links that point
  into the old checkout (no window, more code, ownership logic).
- Option C: apply (all skipped) → rollback → apply again (pointless first pass).
- Chosen: A. Order in the spec: copy catalog → new installer preview
  (read-only) → old `--rollback` → new `--apply` → `--doctor`. Brief window
  without global skills is accepted; the old repo stays the recovery path until
  migration closes. The old rollback also removes the 7 OpenCode agents and the
  OpenCode command (not ported in MVP).

### D3 — Distribution model
- Option A: symlink installer from a stable checkout (as in the old repo).
- Option B: Claude Code plugin/marketplace.
- Chosen: A. Symlink installer from a stable checkout; plugin/marketplace is a
  roadmap item only (revisit if the catalog is shared with others or hooks and
  subagents get packaged). Reason: edit-and-see-immediately workflow, and the
  symlink installer is needed anyway for Codex/OpenCode.

### D4 — What profiles do without Pi
- Context: the old global install links all 67 skills everywhere, so every
  session lists every skill description (cost in context/tokens; Laravel/Astro
  skills appear in unrelated projects). Profiles in the old repo only drove Pi
  routing and the legacy per-project `setup.sh`.
- Option A: global = `common` only; stack profiles linked per project by a
  project setup step.
- Option B: global = everything; drop profiles from the MVP.
- Option C: global = everything; keep profile files as documentation only.
- Chosen: none of A/B/C as stated. User intent is ROLE-based skill loading:
  planner loads only planning skills (no Laravel/Astro), the stack developer
  (e.g. Laravel) loads its own stack skills, the reviewer loads only review
  skills. Profiles therefore become role/stack skill sets, and the global
  install should stay minimal. Mechanism is a RESEARCH TASK in the spec (to
  verify, not assumed): Claude Code subagent/agent definitions with a `skills`
  field to preload skills, `claude --agent <name>` to start a session as that
  agent, and whether global skills can be hidden per project. Sources: Claude
  Code docs only.

### D5 — How roles run
- Option A: role definitions (planner, developer-<stack>, reviewer) installed
  as agents; the user starts each in a fresh session; no auto-orchestration.
- Option B: same definitions, but the main session delegates to them as
  subagents (automatic pipeline).
- Option C: skills only in the MVP; roles deferred.
- Chosen: A + B together. Role definitions (planner, developer-<stack>,
  reviewer) are agent files usable both ways: the user starts them directly,
  or the main session delegates to them as subagents on request ("launch a
  subagent with the Laravel developer", "handle development then review").
  Orchestration is instruction-level (guidance in the repo's AGENTS.md/CLAUDE.md:
  sequential, reviewer in fresh context and never fixes), not an automated
  pipeline or extra code. Delegation to Codex/OpenCode ("review with codex",
  "develop with opencode on deepseek") is post-MVP, listed as roadmap.

### D6 — Which skills migrate
- Option A: copy all 67 skills + 5 extras as is; prune later.
- Option B: copy all, flag candidates to drop (overlap with Claude Code
  built-ins such as simplify/code-review; Pi-only content) for a later pass.
- Option C: curate now, copy only what is kept.
- Chosen: A. Copy all 67 skills + 5 extras unchanged except the Pi-reference
  strip task. Not copied: Pi engine (`src/`, `extensions/`, `.pi/`, `spike/`),
  OpenCode adapters and `.opencode/`. Follow-up task AFTER migration: audit
  which catalog skills overlap or shadow Claude Code built-ins (e.g. simplify,
  code-review) and decide per skill.

### D7 — Upstream updates machinery
- Context: 14 skills are `management: local`; the rest are lock-managed via
  `skills-lock.json` and `npx skills update <name>`, then the `update-skills`
  extra re-applies the `.ai/` path remap (`remap-matt-paths.sh`).
- Option A: copy lock, `update-upstream-skills.sh`, `update-skills` extra and
  keep the `.agents/skills/` layout so the flow works unchanged.
- Option B: copy only the lock as provenance; updates manual until needed.
- Chosen: A. Also copy the lock, `update-upstream-skills.sh`, `update-skills`
  extra, keep `.agents/skills/<name>` layout. Spec includes a check that
  `npx skills update <name>` still works from the new repo (clean tree, one
  test skill) before closing migration.

### D8 — Test strategy for installer and catalog
- Facts [verified]: old tests run with `node --test 'tests/**/*.test.ts'`
  (Node 24.12 strips types, no build); `global-install.test.ts` (615 lines)
  drives the installer against an isolated fixture via `--home DIR`;
  `repo.test.ts` (315 lines) holds structural catalog guards; TypeScript is
  only a devDependency for `tsc --noEmit`. Local Node is v24.12.0.
- Option A: port `global-install.test.ts` and `repo.test.ts` (adapted), run
  with `node --test`, no dependencies, no `tsc`.
- Option B: plain bash test script with a fake `--home`; no Node.
- Option C: no automated tests; rely on `--doctor` and preview.
- Chosen: A. Port and adapt `global-install.test.ts` and `repo.test.ts`
  (strip Pi/OpenCode, add role agent files and the optional Codex/OpenCode
  target), run with `node --test`, zero dependencies, minimal `package.json`
  (`"type": "module"`, `test` script). `tsc` deferred.

### D9 — Provenance and licence layout
- Facts [verified]: licences live per skill (14 folders); provenance is
  `skills-lock.json` (source, skillPath, hash) for upstream skills and
  `metadata.management: local` for authored ones; the old repo has NO root
  LICENSE file although `package.json` declares MIT.
- Option A: keep per-skill licences + lock as is, add a root LICENSE for the
  repo's own content, and a structural test that every skill whose upstream has
  a licence still carries it.
- Option B: A plus a generated root `THIRD_PARTY.md` listing each skill's
  source and licence.
- Chosen: A, with MIT for the repo's own content (root LICENSE). No generated
  THIRD_PARTY.md (derivable from the lock later).

### D10 — Claude Code runner pilot (`7b13282`)
- Derived, not asked: it is Pi-engine code (reviewer via `claude -p` inside
  Pi). Not ported; stays in the archive. User may object.

### D11 — Project templates and per-project setup
- Facts [verified]: old `scaffold.sh` copies `templates/` (`AGENTS.md`,
  `CLAUDE.md` = `@AGENTS.md`, `.ai/{agents,context,features,memory}`) without
  overwriting; `setup.sh` (898 lines) and `unlink.sh` (701 lines) manage
  project-local links. Consumers migrated in M4 have no project links.
  Consumer inventory lives in the old private `PERSONAL_PROJECTS.local.md`.
- Option A: port `templates/` + a slim scaffold only; drop setup.sh/unlink.sh.
  Stack skills arrive via role agents (D4/D5, pending research). Per consumer:
  verify discovery, fix pointers, and run the OLD `unlink.sh` only where
  links into the old checkout remain.
- Option B: A plus a slim `setup-project` linking stack skills/agents into the
  project `.claude/`.
- Option C: port all three scripts unchanged.
- Chosen: A. Port `templates/` + slim scaffold; setup.sh/unlink.sh not ported.
  Per consumer (one at a time, never bulk): verify discovery, fix agent-brains
  references, run the OLD `unlink.sh` only where links into the old checkout
  remain. B (`setup-project`) only if research shows role agents cannot load
  the right skills.

## Approved outputs
- [x] Approved by the user (2026-12-05), with one change: `CLAUDE.md` kept but
  minimal (`@AGENTS.md` import only), plus a T3 research item on whether Claude
  Code reads `AGENTS.md` directly.
  - `AGENTS.md`
  - `CLAUDE.md`
  - `.ai/features/claude-brains-mvp/spec.md`
  - `.ai/features/claude-brains-mvp/tasks.md`
  Not written (not approved/proposed): progress.md, README.md, ADR, glossary.

## Current phase
output
