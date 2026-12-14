---
name: review-diff
description: "Review the changes since a fixed point (commit, branch, tag, or merge-base) along three axes: Standards (does the code follow this repo's documented coding standards?), Spec (does the code match what the originating issue/spec asked for?) and Correctness (does it work, hold under real load and have tests where it is risky?). Runs the reviews as separate passes in this session (sub-agents only on request) and reports them side by side. Use when the user wants to review a branch, a PR, work-in-progress changes, or asks to \"review since X\"."
license: MIT
metadata:
  management: local
  provenance: adopted
  origins:
    - repository: https://github.com/DietrichGebert/ponytail
      path: skills/ponytail-review/SKILL.md
      commit: c11c373e (v5.4.0 line; ideas adapted, text not copied)
      license: MIT
    - repository: https://github.com/mattpocock/skills
      path: skills/engineering/code-review/SKILL.md
      commit: unknown (imported via npx skills before local adoption; the original installed upstream revision was never pinned — the lock file recorded only a content hash)
      license: MIT — full text in LICENSE in this folder
  adopted_at: 2026-10-30
  adaptation: >
    Upstream already remapped here: the tracker convention reads from
    `.ai/agents/issue-tracker.md` and spec lookup covers `.ai/features/`
    instead of `.scratch/`. M1 (2026-10-30) adds the planning-document inputs
    (`spec.md` + `tasks.md`, including historical `prd-`/`tasks-` files),
    acceptance-criteria verification, verifiable-findings rules, the
    review-is-not-fixing boundary and the test-quality questions transferred
    from an earlier reviewer role (C2). The Correctness axis and the three
    lean smells (Existing Helper Ignored, Reinvented Platform, Dead Code) are
    adapted from DietrichGebert/ponytail v5 (skills/ponytail-review). Declared
    management: local so upstream updates can no longer silently overwrite
    these rules.
  last_upstream_review:
    date: 2026-12-12
    commit: 793bb190af8077b579b3d0e1b6dcfc5f41c21f6f
    outcome: merged (diff against the merge-base plus untracked files); sub-agent parts stay superseded by the local inline contract
---

Three-axis review of the changes since a fixed point the user supplies:

- **Standards**: does the code conform to this repo's documented coding standards?
- **Spec**: does the code faithfully implement the originating issue / spec?
- **Correctness**: does the code work, hold at the expected load, and carry a test where it is risky?

Run the three axes as **separate passes in this session**, one after the other, each judged only against its own sources so the axes don't contaminate each other; then aggregate. Use sub-agents (one per axis, in parallel) only when the user asks for them, or when the diff is too large to hold in one context.

**Review is not fixing.** This skill reports findings; it does not edit code,
write the missing work, or repair what it finds. Corrections are a separate
step performed after the review is accepted (by the implementing session or a
new one). Every finding must be independently verifiable: point at the diff
location, cite the requirement or standard it violates, and state what would
make the finding false.

The issue tracker is described in `.ai/agents/issue-tracker.md`. If that file is missing, do not stop: skip issue references, go to the planning documents in step 2 (`.ai/features/<slug>/spec.md` and `tasks.md`) and note in the report that no tracker was configured. Ask the user where issues live only when the commits reference issues and no planning document is found.

## Process

### 1. Pin the fixed point

Whatever the user said is the fixed point (a commit SHA, branch name, tag, `main`, `HEAD~5`, etc.). If they didn't specify one, ask for it.

The diff is `git diff --merge-base <fixed-point>` plus the untracked files (`git ls-files --others --exclude-standard`). List the commits with `git log <fixed-point>..HEAD --oneline`.

Before going further, confirm the fixed point resolves (`git rev-parse <fixed-point>`) and the diff is non-empty. A bad ref or empty diff should fail here, not halfway through a pass.

### 2. Identify the spec source

Look for the originating spec, in this order:

1. Issue references in the commit messages (`#123`, `Closes #45`, GitLab `!67`, etc.), fetched via the workflow in `.ai/agents/issue-tracker.md` (skip this source when that file is missing).
2. A path the user passed as an argument.
3. The planning documents for the work under review: `.ai/features/<slug>/spec.md` with its `tasks.md`, or the historical `prd-<slug>.md` / `tasks-<slug>.md` files written by earlier workflows — match by branch name, feature slug or recent modification.
4. A spec file under `.ai/features/`, `specs/`, or `docs/` matching the branch name or feature.
5. If nothing is found, ask the user where the spec is. If they say there isn't one, the **Spec** pass will skip and report "no spec available".

Alongside the spec, read the matching task list (`tasks.md` / `tasks-<slug>.md`) when it exists: the Spec axis also checks task coverage — every task the plan defined is either implemented or explicitly reported as out of this diff.

### 3. Identify the standards sources

Anything in the repo that documents how code should be written, such as `CODING_STANDARDS.md` or `CONTRIBUTING.md`.

On top of whatever the repo documents, the Standards axis always carries the **smell baseline** below: a fixed set of Fowler code smells (_Refactoring_, ch.3) that applies even when a repo documents nothing. Two rules bind it:

- **The repo overrides.** A documented repo standard always wins; where it endorses something the baseline would flag, suppress the smell.
- **Always a judgement call.** Each smell is a labelled heuristic ("possible Feature Envy"), never a hard violation. Like any standard here, skip anything tooling already enforces.

Each smell reads *what it is* → *how to fix*; match it against the diff:

- **Mysterious Name**: a function, variable, or type whose name doesn't reveal what it does or holds. → rename it; if no honest name comes, the design's murky.
- **Duplicated Code**: the same logic shape appears in more than one hunk or file in the change. → extract the shared shape, call it from both.
- **Feature Envy**: a method that reaches into another object's data more than its own. → move the method onto the data it envies.
- **Data Clumps**: the same few fields or params keep travelling together (a type wanting to be born). → bundle them into one type, pass that.
- **Primitive Obsession**: a primitive or string standing in for a domain concept that deserves its own type. → give the concept its own small type.
- **Repeated Switches**: the same `switch`/`if`-cascade on the same type recurs across the change. → replace with polymorphism, or one map both sites share.
- **Shotgun Surgery**: one logical change forces scattered edits across many files in the diff. → gather what changes together into one module.
- **Divergent Change**: one file or module is edited for several unrelated reasons. → split so each module changes for one reason.
- **Speculative Generality**: abstraction, parameters, or hooks added for needs the spec doesn't have. → delete it; inline back until a real need shows.
- **Message Chains**: long `a.b().c().d()` navigation the caller shouldn't depend on. → hide the walk behind one method on the first object.
- **Middle Man**: a class or function that mostly just delegates onward. → cut it, call the real target direct.
- **Existing Helper Ignored**: new code redoes what a helper already in the repo does (name its path). → call the helper.
- **Reinvented Platform**: hand-written code, or a new dependency, for what the standard library or the platform already provides (name the function or feature). → use that.
- **Dead Code**: code, options or branches nothing reaches. → delete it.
- **Refused Bequest**: a subclass or implementer that ignores or overrides most of what it inherits. → drop the inheritance, use composition.

### 4. Run the three passes

Do the Standards pass fully and write down its findings, then the Spec pass, then the Correctness pass, each without reusing the earlier reasoning. The prompts below are the briefs for each pass; hand them to sub-agents only if the user asked for that.

**Standards pass brief** includes:

- Both diff commands and the commit list.
- The list of standards-source files you found in step 3, **plus the smell baseline from step 3** pasted in full (a sub-agent has no other access to it).
- The brief: "Report, per file/hunk where relevant, (a) every place the diff violates a documented standard: cite the standard (file + the rule); and (b) any baseline smell you spot: name it and quote the hunk. Distinguish hard violations from judgement calls: documented-standard breaches can be hard, but baseline smells are always judgement calls, and a documented repo standard overrides the baseline. Skip anything tooling enforces. Under 400 words."

**Spec pass brief** includes:

- Both diff commands and the commit list.
- The path or fetched contents of the spec and its task list.
- The brief: "Report: (a) acceptance criteria / requirements the spec asked for that are missing or partial — quote the criterion and say what in the diff fails or omits it; (b) behaviour in the diff that wasn't asked for (scope creep); (c) requirements that look implemented but where the implementation looks wrong; (d) planned tasks with no corresponding change in the diff. Quote the spec line or task ID for each finding and name the diff location that shows the problem or gap. Under 400 words."

**Correctness pass brief** includes:

- Both diff commands and the commit list.
- The code the diff touches, which the pass reads itself (a sub-agent gets the paths): the callers of every changed function, what the changed code calls, the tests, and the README and deploy config for the expected load (one person running a script, or many users and processes at once; say which load you assumed).
- The brief: "Report only findings that come with a concrete case, 'this input or situation leads to this wrong result': (a) Bug: wrong result, crash, a missed edge case (empty, zero, last item, rounding, time zones, the values just below and just above each limit), a caller broken by a changed signature or behaviour; (b) Risk: injection, weak randomness, secrets, missing checks on user input, data loss (errors swallowed, writes in the wrong order, no transaction); (c) Scale: check-then-write races, the same work done by every process, unbounded growth, a query per item, O(n²) on large input; (d) Missing test: risky new logic (a branch, a parser, money, security, a data write, a bug fix) with no test that fails when it breaks; (e) Speed: a large slowdown is a finding, a small win is a suggestion. Re-read the lines before reporting and drop what the code disproves (the caller exists, the value can be empty). A `shortcut:` comment that names its limit is a decision, not a finding, unless the expected load already crosses it. Name the smallest fix in one line and do not apply it. Under 400 words."
- Checks: run the tests, lint and typecheck the repo already configures when they are cheap, and say what ran. A throwaway probe (a scratch test or script outside the repo, never left behind) is the way to turn a suspected edge case into a concrete case.
- When the diff is itself a set of fixes for an earlier review, add to the brief: "For each fix, probe the nearest inputs just outside the case the fix names (is the fix complete, or only for the listed examples?); check that no fix undoes or contradicts another fix or a downstream rule (a prompt, a caller, a spec criterion); check that any changed test was not bent to fit the new behaviour."

If the spec is missing, skip the Spec pass and note this in the final report.

### 5. Aggregate

Present the three reports under `## Standards`, `## Spec` and `## Correctness` headings, verbatim or lightly cleaned, numbering findings continuously so the user can answer "fix 2 and 5". Tag each finding with a severity and order the findings **within each axis** by it:

- `blocking`: a demonstrated wrong result, a broken requirement or a violated documented hard standard.
- `should-fix`: a real gap or risk with a concrete case, not yet a wrong result.
- `nit`: a judgement call (smell, naming, wording).

Do **not** merge or rerank findings across axes, because the axes are deliberately separate (see _Why three axes_). Drop or rewrite any finding that is not verifiable (no diff location, no cited requirement/standard, or a matter of taste presented as a defect); say so explicitly rather than passing it through. A finding hedged with "possible" and no concrete case is not verifiable: either prove it (read the code, run a throwaway check) or demote it to a single `nit` line. When two axes report the same defect, keep it in the axis where it is strongest and give the other a one-line "see #N" instead of a second full finding.

End with a one-line summary: total findings per axis, and the worst issue _within each axis_ (if any). Don't pick a single winner across axes: that's the reranking the separation exists to prevent.

State which checks the review actually ran (tests, lint, typecheck, throwaway probes) and which it did not.

## Test-quality questions (all axes)

When the diff adds or changes tests — or when you are tempted to request more tests — ask, per assertion:

- Which approved or established observable contract does it protect?
- Where does the expected value come from, independently of the implementation?
- Which plausible regression would make it fail?

Read the existing tests before requesting more: a green suite or a coverage number alone does not prove protection, and sufficient existing coverage or a non-behavioral edit can justify requesting none. Request the smallest addition that would catch a real defect; when a verification gate or wrapper is configured by the diff, expect evidence of a representative valid input accepted and an invalid one rejected through the real entrypoint. Distinguish a missing observation from a demonstrated defect.

## Why three axes

A change can pass one axis and fail another:

- Code that follows every standard but implements the wrong thing → **Standards pass, Spec fail.**
- Code that does exactly what the issue asked but breaks the project's conventions → **Spec pass, Standards fail.**
- Code that follows the conventions and the spec but fails on an empty list or under concurrent writes → **Standards and Spec pass, Correctness fail.**

Reporting them separately stops one axis from masking another.
