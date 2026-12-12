---
name: rewrite-prompt
description: Rewrite a rough or dictated request into a well-formed prompt for Claude Code, following Anthropic's prompting guidance. Invoke explicitly as /rewrite-prompt followed by the rough text. Outputs the prompt only; never runs it.
disable-model-invocation: true
metadata:
  management: local
  provenance: original
---

# Rewrite prompt

Turn the user's rough request (typed or dictated) into one prompt they can send as their next message. Output the prompt. Running it is the user's decision.

Reply and write the prompt in the language of the rough text.

## Process

### 1. Triage by size

- One-line change or a plain question: skip the four parts, which would be ritual here. When the text is already clean, say "send it as is"; when it carries filler or false starts, return it as one cleaned line. Then stop.
- A feature spanning several tasks: say "use `/spec-and-tasks`" and stop.
- A multi-hour or unattended run: say "use `/long-horizon-brief`" and stop.
- Anything else: continue.

Done when you have named the size class.

### 2. Extract the four parts

Take each part from the user's own words. Read project files only to name a path, command or feature the user referred to loosely.

- **Job**: the outcome that should be true afterwards. When the user names a task that serves a larger outcome they hinted at, state the outcome and keep the task as the starting point. Keep the user's scope; offer a wider one as a separate option line.
- **Why**: who it is for and what it enables, in one or two sentences.
- **Boundaries**: what stays untouched, and what needs the user's approval first (destructive or irreversible actions, scope changes). When the user is asking or thinking aloud, the deliverable is an assessment and no files change until they ask.
- **Done**: an observable condition plus the way to check it (a command, a test, a page to open). In the prompt, state that Claude stops when this holds, or when it is blocked on input only the user can give.

Done when each part is filled from the user's words, filled with a value marked `(proposed)`, or listed as a question.

A `(proposed)` value is allowed only when the project already defines it (the `check` command from `AGENTS.md`, a task's `Verify:` line). Metrics, deadlines, names and numbers the user did not give stay out; ask instead.

### 3. Write the prompt

- Plain prose or a short labeled list, one short paragraph per part.
- State what, not how. Keep a "how" only when the user gave it as a real constraint ("use the existing `X`").
- Use normal capitalization and calm wording; the model follows plain instructions.
- Keep every concrete detail the user gave: paths, names, numbers, error text. Drop filler, false starts and repetition.
- Do not add steps, features or checks the user did not ask for.

### 4. Deliver

1. The prompt in one fenced block, ready to paste.
2. Under it, only what needs the user: one line per value marked `(proposed)`, then every question that blocks a part in a single list, asked together, once. Nothing else.

Done when the block holds all four parts or a stated reason a part is absent.
