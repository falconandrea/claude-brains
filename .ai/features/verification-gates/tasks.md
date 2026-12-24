# Tasks — Verification gates

Spec: [spec.md](spec.md). Status: approved 2026-12-09; all tasks done (T9 on 2026-12-24). Commit and push
only when the user asks.

Order: T1 and T2 can start independently. T3 after T2. T4 after T1. T5 after
T4. T6 after T2 and T4. T7 after T2–T6. T8 after T7. T9 after T8.

## T1 — Verify tool behavior per stack

Status: done (2026-12-09)

For Laravel (Pint, Larastan, Pest), Next.js, Astro and Node/Fastify (tsc,
ESLint or Biome, Vitest, `astro check`), establish by running them on a
consumer:
- which flags give failures-only output;
- the exit codes;
- which `eslint-plugin-react-hooks` rules are active through each consumer's
  current config.

Record the findings as notes for T4. Do not record unverified flags as fact.

- Affected areas: notes inside the T4 skill's references (planned). No
  consumer files change.
- Verification: each flag listed with the command that was run and an excerpt
  of its output (shell-capable session).
- Satisfies: AC-5 (quiet flags), D9.

## T2 — Template verification policy and enforce-first directive

Status: done (2026-12-09)

Rewrite `templates/AGENTS.md` § Verification to cover B2 and B3, and add the
B4 directive to Stable directives. Keep manual-verify mode. Remove the "no
full suite unless asked" wording that conflicts with D2.

- Affected areas: `templates/AGENTS.md`.
- Verification: read the section against AC-1 and AC-2; `git diff --check`.
- Satisfies: AC-1, AC-2.

## T3 — Enforce-first in solution-capture and lessons-gardener

Status: done (2026-12-09)

`solution-capture`: the proposal gains an "enforceable by a check?" item. When
the answer is yes, it proposes the test or rule, and the lesson line points to
it.

`lessons-gardener`: the report lists lessons that are candidates for
conversion, each with a proposed check type. It stays read-only until
approval.

- Affected areas: `.agents/skills/solution-capture/SKILL.md`,
  `.agents/skills/lessons-gardener/SKILL.md`.
- Verification: `npm test`; read both against AC-3 and AC-4.
- Satisfies: AC-3, AC-4.

## T4 — New skill `verification-gates`

Status: done (2026-12-09)

Create a local, explicit-invocation skill. It contains:
- the check contract (B1) and the no-loosening policy (B3), so an adoption can
  write them into a consumer's `AGENTS.md`;
- per-stack recipes (B6) using the flags verified in T1;
- the optional tier, with when each item pays off;
- the adoption order: check, then the AGENTS.md wording, then boundaries, then
  dead code;
- edge-case handling from the spec.

Follow `writing-for-agents`. Add whatever registration the catalog requires
(installer listing, tests or profiles) as the repository tests reveal it.

- Affected areas: `.agents/skills/verification-gates/` (new). Possibly
  `profiles/*.list` and `THIRD_PARTY_NOTICES.md` (not needed if no
  third-party text is used).
- Verification: `npm test`; `./install-global-skills.sh` preview shows the new
  link; read against AC-5.
- Satisfies: AC-5.

## T5 — agent-readiness checklist

Status: done (2026-12-09)

Add or extend capabilities so the audit evaluates the aggregate `check` (B1)
and the no-loosening policy (B3), and points remediation to
`verification-gates`. Keep the existing IDs stable; new IDs continue after
AR-24.

- Affected areas: `.agents/skills/agent-readiness/references/checklist.md`;
  possibly `.agents/skills/agent-readiness/SKILL.md`.
- Verification: `npm test`; read against AC-6.
- Satisfies: AC-6.

## T6 — Align framework skills

Status: done (2026-12-09)

Make the verification steps of the `laravel`, `nextjs` and `astro` skills
defer to the project's `check` when it exists, and fall back to their current
steps otherwise. Remove any wording that contradicts AC-1.

- Affected areas: `.agents/skills/laravel/SKILL.md`,
  `.agents/skills/nextjs/SKILL.md`, `.agents/skills/astro/SKILL.md`.
- Verification: `npm test`; read against AC-7.
- Satisfies: AC-7.

## T7 — Catalog verification

Status: done (2026-12-09)

Run the repository checks and the privacy search over the changed files.

- Verification:
  - `npm test`;
  - `bash -n` on any changed shell script;
  - `git diff --check`;
  - a search of the diff for consumer names and home-directory paths (the
    names come from the private rollout file, which itself is not added to
    the repository).
- Satisfies: AC-8.

## T8 — Pilot consumer

Status: done (2026-12-09)

In the pilot consumer named in `~/.claude-brains/verification-rollout.md`,
use `verification-gates` to add `check` and the AGENTS.md wording. This is a
separate session in that repository, with the user's go-ahead, and missing
tools are proposed before they are installed.

Run `check` end to end. Record its duration, its output volume and any
pre-existing failures in the rollout file.

- Affected areas: the pilot consumer's `package.json` and `AGENTS.md`, and the
  private rollout file. Nothing in this repository.
- Verification: the real `check` output, with its exit code and duration.
- Satisfies: AC-9.

## T9 — Retrospective and next consumers

Status: done (2026-12-24)

Outcome: no Stop hook (D4), no optional-tier default (D10), CI runs `check`
(D11), `/setup` points to `/verification-gates` (D12). The recipes gained the
rollout findings and two Cloudflare contract tests. The figures are in the
spec's retrospective.

Feed the pilot findings back into the recipes. Decide on:
- a light Stop hook (D4), only on changed files and guarded against loops;
- which optional-tier items to adopt.

Also: promote rules proven in two or more projects into the recipes and make
`/setup` start a new project with them (a default `check`, the no-loosening
wording and the standard config-contract tests). Do it after two or three
rollouts, once it is clear what is really common; the private
`cross-project.md` is the input.

Update this spec's decisions. Order the remaining consumers in the rollout
file and migrate them one at a time.

- Affected areas: `.agents/skills/verification-gates/`, this spec, the
  private rollout file.
- Verification: `npm test` for any catalog change; the decisions are recorded
  in the spec.
- Satisfies: AC-9 follow-up, D4.

## T10 — Cross-project lessons

Status: done (2026-12-10) — wording only; first real use is the next rollout

A private file, `~/.claude-brains/cross-project.md`, holds rules proven in one
project and reusable on the same stack. `solution-capture` proposes a line for it
(item 7). `verification-gates` reads it for the project's stack and offers its
rules as candidate checks. A rule that is generic and verified in two or more
projects is promoted to a recipe, without project names. `/setup` is unchanged
for now.

- Affected areas: `.agents/skills/solution-capture/SKILL.md`,
  `.agents/skills/verification-gates/SKILL.md`, the private file.
- Verification: `npm test`; `git diff --check`; no consumer names in the diff.
