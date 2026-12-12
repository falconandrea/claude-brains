# Backlog

Ideas parked for later. Each entry says what it is, why it is parked, and when
to revisit it.

## Intent review in the developer roles

- **What:** at the end of each task, the developer role rereads the task line
  and the spec's acceptance criteria, compares them with the diff, and lists
  any deviation. Today the roles verify only "with the project's commands"
  (tests and checks), not conformance to the spec.
- **Where it would go:** one sentence in the four `agents/developer-*.md`
  files (then regenerate `opencode/agents/`), or in `verification-gates` if
  that skill grows a spec-conformance step.
- **Why parked:** `verification-gates` is still in progress; decide where the
  sentence belongs once it closes.
- **Revisit:** after the `verification-gates` feature is closed.

## Stack skills per project instead of global

- **What:** today the installer links every catalog skill into
  `~/.claude/skills`, so every session lists every stack's skills (Laravel,
  Livewire, Pest and Volt in an Astro project, for example). Make stack skills
  load only where the stack is used, for example through project
  `skillOverrides` generated from `profiles/*.list` (the mechanism the roles
  already use), or by linking stack profiles per project.
- **Evidence:** a skill usage report on 2026-12-10 showed about 6,000 tokens of
  catalog skill listings in every turn. The most expensive were
  `pest-testing`, `tailwindcss-development`, `laravel-best-practices`,
  `sql-pro`, `test-master` and `livewire-development`. Its usage window was
  only 7 days, so it is no basis for removing skills from the catalog.
- **Why parked:** it is a structural installer change that touches consumers,
  so it needs a spec (`/spec-and-tasks`).
- **Revisit:** after the `verification-gates` feature is closed.
