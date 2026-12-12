---
name: verification-gates
description: Set up or harden a project's `check` command, the deterministic done gate agents run before calling a task finished. Invoke explicitly as /verification-gates in the project to change.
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
   separate named commands.
2. The pre-existing failures, each with a disposition:
   - mechanical fix in its own change (formatting);
   - one-time baseline (static analysis);
   - left open with the reason.
3. The missing tools worth adding, from the recipe's optional tier, each with
   its package and config. Nothing is installed until approved.
4. The `AGENTS.md` wording from step 5, naming this project's real config
   files.
5. Candidate checks drawn from `.ai/memory/lessons.md` and from the
   cross-project file: lessons that a test, arch rule, lint rule or
   config-contract test could enforce, marking which apply to this project.

End the turn and wait. Approval covers only the items the user accepts.

## 4. Apply

Add the approved scripts, configs, baselines and checks. Run `check` end to
end and record the exit status, duration and output size. When it runs
longer than about two minutes, split it into a fast `check` and a named slow
command, and report the split.

Done when `check` exits 0 on the current code, or exits non-zero only on the
failures the user chose to leave open, each one listed.

## 5. AGENTS.md

Make the project's `AGENTS.md` § Verification match the catalog template:
- targeted checks while iterating;
- `check` once before calling a task done;
- manual mode overrides the gate;
- checks are tightened freely and loosened only with approval.

Add one line naming this project's `check`, its prerequisites (for example
"start Sail first"), and the config files that count as loosening when
edited. Name only enforcement that exists and runs. Planned checks go in
`.ai/memory/progress.md`.

## 6. Report

Report:
- the `check` composition;
- the observed result, duration and output size;
- the dispositions of pre-existing failures;
- what was installed;
- the lesson-derived checks added and those deferred;
- what was not run, and why.

## Adoption order

Adopt one layer at a time, and move to the next only when the current one is
reliable:

1. `check` plus the `AGENTS.md` wording.
2. Checks derived from lessons.
3. Module boundaries (arch tests, import rules), once a module structure
   exists.
4. Dead-code detection.
5. Anything else in the optional tier, when its trigger applies.

Hooks that block the agent from stopping while `check` fails stay out until
`check` is fast and reliable in that project. A Stop hook fires on every
turn and can loop on a failure the agent cannot fix.
