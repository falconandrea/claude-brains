---
name: verification-before-completion
description: Use when about to claim work is complete, fixed, or passing, before committing or creating PRs - requires running verification commands and confirming output before making any success claims; evidence before assertions always
license: MIT
metadata:
  management: local
  provenance: adopted
  origins:
    - repository: https://github.com/obra/superpowers
      path: skills/verification-before-completion/SKILL.md
      commit: 48410c7f1973bd66569a627ef27ef6619e0ba923
      license: MIT — full text in LICENSE in this folder
  adopted_at: 2026-10-22
  adaptation: >
    Aligns verification ownership with available tools, preserves observable
    test-first work and uses existing approved contracts without repeated gates.
    Condensed: repeated rules, slogans and emphasis removed.
---

# Verification Before Completion

State that something works only when current evidence shows it. This applies to
every way of saying so ("done", "fixed", "should pass"), and before committing,
opening a PR, or moving to the next task.

## Before each claim

1. Identify the command that proves it.
2. Run it now, in full. If execution belongs to an orchestrator, inspect its
   current result instead.
3. Read the output: exit code, failure count, skipped tests.
4. Report what it shows. If it fails or does not cover the claim, say so with
   the output. If a check was not run, say that and why.

## What counts as evidence

| Claim | Requires | Not sufficient |
|---|---|---|
| Tests pass | Test output with 0 failures | A previous run |
| Linter clean | Linter output with 0 errors | A partial check |
| Build succeeds | Build command exits 0 | Linter passing |
| Bug fixed | The original symptom no longer occurs | Code changed |
| Regression test works | It fails without the fix and passes with it | It passes once |
| Delegated work is done | The diff shows the changes, and checks pass | The agent's report |
| Requirements met | Each acceptance criterion checked | Tests passing |

## Who runs the checks

A role without execution tools reports its edits and the pending checks; it
does not claim tests passed from reading the code. The orchestrator runs them,
and the reviewer judges the evidence supplied.

An orchestrator result counts when it identifies what ran, on which revision,
and with what outcome. When no results are supplied, say verification is
unavailable: an empty list proves neither success nor why checks are absent.
Say whether a result is current, reused or unavailable.

A green run establishes only the checks it performed. Distinguish a regression
test seen failing first from one written without an observed failure.
