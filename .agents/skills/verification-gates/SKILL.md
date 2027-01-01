---
name: verification-gates
description: Set up, harden or prove a project's `check` command, the deterministic done gate agents run before calling a task finished. Invoke explicitly as /verification-gates in the project to change.
disable-model-invocation: true
metadata:
  management: local
---

# Verification gates

A project's verification should decide whether a change is done. The agent's
own reading of the code should not. The gate is one command, `check`
(`composer check`, or `<package manager> run check`). It wraps the tools the
project already has, prints failures only, and finishes in about two minutes.
Prose rules in `AGENTS.md` cover only what no tool can decide.

Work in the project being changed, one project per session. Change nothing
until step 3 is approved.

When the project already has a `check` and the user only wants it proven, do
the inventory, then steps 5 and 7.

## 1. Inventory

Read `AGENTS.md`, the manifests (`package.json`, `composer.json`), the tool
configs and the CI workflow. Record:
- the package manager;
- the existing scripts;
- the format, lint, static-analysis, typecheck and test tools in use;
- the services the tests need (database, containers);
- what CI runs.

If `~/.claude-brains/cross-project.md` exists, read the sections for this
project's stack: they list rules proven in other projects, with the check that
enforces each. Use them as candidates in step 3, and never copy names or
paths from that file into the project.

Then read the recipe for the stack: [Laravel](references/laravel.md), or
[TypeScript](references/typescript.md) for Next.js, Astro and Node.

Done when every tool the gate could wrap is listed with the command that
runs it.

## 2. Baseline run

Run each tool once as the gate would run it. Record for each:
- exit status;
- duration;
- output size;
- every failure that was already there before this work.

A tool that cannot run because a service is down is recorded as not run,
with the prerequisite. It is never recorded as passing.

Done when every listed tool has an observed result.

## 3. Proposal and approval

Present:

1. The `check` composition: which commands, in which order, with which flags.
   It reuses existing scripts. Slow suites (end-to-end, mutation) become
   separate named commands. When CI runs the same steps one by one, propose
   replacing them with `check`, after any service setup and with the same job
   name, so the local and CI gates cannot drift apart.
2. The pre-existing failures, each with a disposition:
   - mechanical fix in its own change (formatting);
   - one-time baseline (static analysis);
   - left open with the reason.
3. The missing tools worth adding, from the recipe's optional tier, each with
   its package and config. Nothing is installed until approved.
4. The `AGENTS.md` wording from step 6, naming this project's real config
   files.
5. Candidate checks drawn from `.ai/memory/lessons.md` and from the
   cross-project file: lessons that a test, arch rule, lint rule or
   config-contract test could enforce, marking which apply to this project.

End the turn and wait. Approval covers only the items the user accepts.

## 4. Apply

Add the approved scripts, configs, baselines and checks. Run `check` end to
end and record the exit status, duration and output size. When it runs
longer than about two minutes, split it into a fast `check` and a named slow
command, and report the split. Suites that need a database are the usual
cause: name them separately and keep them in CI.

Confirm that files written by the tools themselves (test reports, caches,
coverage) are ignored by git and by the formatter. A leftover report makes the
next `check` fail on a file nobody wrote.

Done when `check` exits 0 on the current code, or exits non-zero only on the
failures the user chose to leave open, each one listed.

## 5. Prove the gate

A green `check` shows that the code passes, not that the gate would catch a
defect. Plant five bugs and see which ones turn it red.

1. Work in a disposable copy outside the checkout that includes uncommitted
   and git-ignored files (`.env`, dependencies), so the gate runs as it does in
   the project. Run `check` there first: a copy that does not reproduce the
   checkout's result proves nothing. When the gate is tied to the checkout path
   (containers that mount it, for example), ask before planting in the checkout
   itself, and do it only on a clean, committed tree.
2. Write down the five bugs before running any. Each changes observable
   behavior, in code this project depends on: a boundary or calculation, a
   missing permission or input check, a swallowed error, a broken contract
   between modules, a wrong config value. Prefer defects from
   `.ai/memory/lessons.md`. At most one may be a type or syntax error.
3. Plant one bug, run `check`, record the result, restore the file, and
   confirm the tree is back to its starting state before the next one.

A bug is **caught** when `check` fails because of it, and the output points to
it. It **survived** when `check` still passes, or fails only for a reason
already listed in step 2. Keep the original five in the report, survivors
included.

For each survivor, propose the smallest check that would catch it, and add it
only when the user approves. Then plant that bug again and confirm it is caught.

Done when all five bugs have an observed result and the project's tree holds
none of them. When `check` cannot run, report the proof as not run.

## 6. AGENTS.md

Make the project's `AGENTS.md` § Verification match the catalog template:
- targeted checks while iterating;
- `check` once before calling a task done;
- manual mode overrides the gate;
- checks are tightened freely and loosened only with approval.

Add one line naming this project's `check`, its prerequisites (for example
"start Sail first"), and the config files that count as loosening when
edited. Name only enforcement that exists and runs. Planned checks go in
`.ai/memory/progress.md`.

## 7. Report

Report:
- the `check` composition;
- the observed result, duration and output size;
- the dispositions of pre-existing failures;
- what was installed;
- the five planted bugs: what each broke, caught or survived, and by which
  check;
- the lesson-derived checks added and those deferred;
- what was not run, and why.

## Adoption order

Adopt one layer at a time, and move to the next only when the current one is
reliable:

1. `check`, proven with planted bugs, plus the `AGENTS.md` wording.
2. Checks derived from lessons.
3. Module boundaries (arch tests, import rules), once a module structure
   exists.
4. Dead-code detection.
5. Anything else in the optional tier, when its trigger applies.

Do not add a Stop hook that runs `check`. It fires on every turn, costs from
seconds to minutes each time, and can loop on a failure the agent cannot fix.
The `AGENTS.md` done gate plus `check` in CI covers the same ground.
