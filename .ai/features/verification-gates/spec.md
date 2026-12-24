# Spec — Verification gates

Status: **approved** 2026-12-09. Tasks: [tasks.md](tasks.md).

## Goal

Whether an agent's task is done should be decided by deterministic checks
the project owns. Neither the agent's judgment nor a growing list of prose
rules should decide it. Prose rules stay only for what no tool can decide.
When the user corrects an agent, or when a lesson is recorded, the first
question becomes "can a check enforce this?". A new line of text is the
fallback.

The source is a widely shared list that orders guardrails from codebase shape
and static analysis up to runtime checks, with agent rules last. An external
draft turned it into per-stack rules files; it was reviewed and not adopted
as written. This spec keeps the principle and fits it to this catalog.

### Evidence behind the scope

Drawn from consumer sessions and the consumers' `lessons.md` files in December
2026. Consumer names stay out of this repository.

- Agents already run lint, typecheck and tests often, tens of runs per project
  in recent sessions. Token cost is already being paid, so the lever is
  output volume, not whether checks run.
- Agent-written suppressions (`eslint-disable`, `any`, `@phpstan-ignore`,
  skips) are almost absent. Guarding against loosening is a cheap safeguard,
  not a fix for an observed problem.
- Recorded lessons are mostly about runtime, deploy, configuration,
  concurrency, security and AI-output integrity, not code style or types.
  Value lies in behavior and contract tests, lessons turned into tests or arch
  rules, and post-deploy smoke checks. More static tooling adds less.
- No consumer exposes one aggregate `check` command. One has a test suite with
  no script to run it. The Laravel consumers run Larastan at level 5 with no
  analysis script.
- Session evidence is uneven (some projects have 0–3 retained sessions).
  Lessons cover a longer period and point the same way.

## Behavior

**B1 — Check contract.** Each consumer exposes one entry point, `check`
(`composer check`, or `<package manager> run check`). It wraps the tools the
project already has: format check, lint, static analysis or typecheck, and the
fast test suite. Output is quiet, showing failures only. Target runtime is
about two minutes or less. Slow suites (end-to-end, mutation) stay as separate
commands and are run on demand.

**B2 — Verification policy.** Agents run targeted checks while iterating and
run `check` once before declaring a task done, reporting its real result. The
template's manual-verify mode still overrides everything: nothing runs, and
commands are handed to the user. Without a `check` entry point, the current
smallest-check policy applies and the agent says no aggregate gate exists.

**B3 — No loosening.** Agents may add or tighten rules, tests and arch rules.
Loosening needs explicit user approval with a stated reason. Loosening means:
lowering an analysis level, adding ignore entries or baseline entries,
disable comments, `skip`/`only`, weakening or deleting existing assertions,
`--no-verify`, or editing tool config to make a check pass. Snapshot updates
show the diff and the reason. If a rule looks wrong, the agent stops and names
it.

**B4 — Enforce first.** When the user corrects an agent, or a lesson or
solution is about to be recorded, the agent first asks whether a test, arch
rule, lint rule, type or config-contract test can enforce it. If one can, it
proposes that check, with a failure message that says what to do instead. A
`lessons.md` line is written only when no tool can express the rule, or it
points to the check through `Refs:`.

**B5 — Truthful rules.** Project instructions name only checks that exist and
run. Planned enforcement is described as planned.

**B6 — Stack recipes.** One catalog reference describes, for Laravel, Next.js,
Astro and Node/Fastify:
- the minimal `check` composition and its quiet-output flags;
- the optional tier and when it pays off.

The optional tier: dead-code detection, property tests on critical pure
logic, browser smoke tests, post-deploy smoke checks, and raising static
analysis with a baseline.

**B7 — Audit.** `agent-readiness` reports whether the check contract (B1) and
the no-loosening policy (B3) are in place. It points remediation to the
recipes (B6).

## Boundaries

In scope: `templates/AGENTS.md`, `solution-capture`, `lessons-gardener`,
`agent-readiness`, the verification steps of the `laravel`, `nextjs` and
`astro` skills, a new recipe skill (D7), and one pilot consumer.

Non-goals for this cycle:
- Stop or other enforcement hooks (T9 decided against a Stop hook, D4).
- A subagent that reads logs.
- Mutation testing by default, formal methods, deterministic simulation
  testing.
- A barrel `index.ts` module rule, or dependency-cruiser by default.
- Mandated codemods.
- Custom `useEffect` wrapper conventions.
- Copying any rules file as `CLAUDE.md`.
- Bulk edits to consumers.
- The missing Node developer role (tracked in the skill feedback log).

## Constraints

- This repository's `AGENTS.md` applies:
  - catalog edits reach every consumer on its next session;
  - consumers are changed one at a time;
  - English for docs and commits;
  - no commit or push without a request;
  - the repository is public, so no project names, personal details or local
    paths.
- Skills edited here follow `writing-for-agents`. New skills carry
  `metadata.management: local` and must pass `npm test`.
- Recipes wrap whatever a consumer already uses (npm or pnpm, ESLint/Prettier
  or Biome). They never prescribe replacing a working tool.
- Agents never install a tool silently. They propose the package and its
  config, then wait.

## Edge cases

- **The project has no tests:** `check` wraps what exists, and the gap is
  reported rather than filled with invented tests.
- **`check` fails for pre-existing reasons on adoption:** the old failures are
  baselined once, with user approval. After that, new baseline entries count
  as loosening (B3).
- **`check` takes more than about two minutes:** it is split into a fast
  `check` and a slower named command, and the split is reported. Tests are not
  dropped.
- **A flaky test:** reported with evidence, never skipped silently.
- **Checks need services** (a database, containers): the prerequisite is
  documented next to the command. If the service is unavailable, the agent
  reports `check` as not run, not as passed.
- **Monorepo:** an aggregate root `check` or one per package, stating which
  packages it covers.
- **Manual-verify mode:** nothing runs, whatever B2 says.
- **A tool in the recipe is missing:** the agent proposes installing it and
  waits (Constraints).

## Decisions

- **D1.** One aggregate `check` per consumer, wrapping existing tools. One
  command makes "done" discoverable and uniform across stacks.
- **D2.** Targeted checks while iterating and `check` once at task end. This
  replaces "no full suite unless asked": it bounds cost while still giving a
  final gate.
- **D3.** No subagent for logs: quiet reporters plus the existing output
  condenser. A subagent starts cold and the main agent needs the failure
  details anyway.
- **D4.** No Stop hook (decided 2026-12-24 in T9; it was deferred until the
  pilots had run). `check` takes from seconds to almost five minutes, false
  blocks were nearly as frequent as real catches, and CI covers what local
  runs miss.
- **D5.** Tightening is free and loosening needs approval. This resolves the
  external draft's contradiction between "never edit config" and "add a rule
  per module".
- **D6.** Enforce-first is stated once in `templates/AGENTS.md`, and acted on
  in `solution-capture` and `lessons-gardener`. A single policy owner, with
  the skills applying it at the moment lessons are written.
- **D7.** Stack recipes go in a new local skill, `verification-gates`,
  invoked explicitly. `agent-readiness` is audit-only, while setting up a gate
  is remediation with its own approval step. Alternative: a reference file
  under `agent-readiness`.
- **D8.** The consumer rollout list lives outside the repository, in
  `~/.claude-brains/verification-rollout.md`, because the repository is
  public.
- **D9.** React effect discipline comes from the lint rules the consumers
  already ship (`eslint-plugin-react-hooks` 7.x, directly or via
  `eslint-config-next` 16). The rules actually active are verified per project
  in T1.

- **D10.** No optional-tier tool is adopted by default: no failure in the
  rollouts would have been caught by one. Each project decides on its own
  triggers.
- **D11.** CI runs `check` itself instead of a parallel list of steps, where
  service setup allows it.
- **D12.** `/setup` writes no code, so it does not create a `check`. It lists
  `/verification-gates` as the task after the project skeleton.

## Retrospective (2026-12-24)

Nine consumers have a `check` on their main branch; seven run it in CI. Session
transcripts since 2026-12-09 hold roughly one hundred local runs. The count is
approximate because some piped outputs hide the result.

- Real problems: six lint errors, two type errors, two broken feature tests
  (CI reported these before the local run).
- False blocks: a test report file left in the tree; two tests that depended on
  the checkout path.
- Unresolved: one concurrency test that failed once in CI, either a bug or a
  flaky test.
- The two-minute target (A2) holds except where database suites run inside
  `check` (up to 283 s of tests).

## Observable acceptance criteria

- **AC-1.** `templates/AGENTS.md` § Verification states, without
  contradiction:
  - targeted checks while iterating;
  - `check` before declaring done, with its real result reported;
  - manual-verify mode overrides;
  - the fallback when no `check` exists;
  - the no-loosening rule with its list.
- **AC-2.** `templates/AGENTS.md` contains the enforce-first directive (B4).
- **AC-3.** Given a qualifying capture, the `solution-capture` proposal
  includes an "enforceable by a check?" item. When the answer is yes, it
  proposes the test or rule and references it from the lesson line.
- **AC-4.** The `lessons-gardener` report lists existing lessons that could
  become checks, each with the proposed check type. It stays read-only until
  approval.
- **AC-5.** `verification-gates` exists:
  - local management metadata, explicit invocation only;
  - recipes for Laravel, Next.js, Astro and Node/Fastify, each with a `check`
    composition and quiet flags verified in T1;
  - an optional tier;
  - it never installs without approval and never documents enforcement that
    is not present.
- **AC-6.** The `agent-readiness` checklist evaluates the check contract and
  the no-loosening policy, and points remediation to `verification-gates`.
- **AC-7.** The verification steps of `laravel`, `nextjs` and `astro` defer to
  the project's `check` when it exists, and none contradicts AC-1.
- **AC-8.** `npm test` passes, `git diff --check` is clean, and a search for
  consumer names and home-directory paths in the changed files finds nothing.
- **AC-9.** One pilot consumer runs `check` end to end, with quiet output and
  within the time target. Its result is recorded in the private rollout file,
  and the findings are fed back into the recipes.

## Residual assumptions

- **A1.** The `check` name is the same for every stack. No per-stack aliases.
- **A2.** About two minutes is the time target. The pilot may revise it.
- **A3.** The pilot is the Next.js consumer whose tests have no run script
  (named in the private rollout file).
- **A4.** `verification-gates` is not added to any role's `skills:` list in
  this cycle. It is invoked in the main session during rollout.
- **A5.** Post-deploy smoke checks belong to the optional tier, not to
  `check`.
