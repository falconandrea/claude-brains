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
- **Decision (2026-12-15):** add it, together with a short closing report
  (what was verified and with which commands, deviations from the spec, whether
  a sensitive zone was touched). The report must reference
  `verification-before-completion`, not repeat its rules.
- **Test plan:** after the change, run it on one or two consumer tasks and
  check whether the deviations it lists are real and useful, not noise.
- **Why parked:** `verification-gates` is still in progress; decide where the
  sentence belongs once it closes.
- **Revisit:** after the `verification-gates` feature is closed; write one
  small spec with the risk-zones entry below.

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
- **Decision (2026-12-15):** do it soon, but first weigh pros and cons in the
  spec. Pros: fewer listing tokens per turn, no copies of skills. Cons: state
  spread over every project, the file must be regenerated whenever a profile
  changes, and a project without the file silently gets every skill back.
- **Alternative measured (2026-12-22, Claude Code 2.1.355, scratch project):**
  the `paths` frontmatter field keeps a skill out of the listing until a
  matching file is read; brace globs and `**/*.blade.php` work. The catch:
  typing `/<skill>` before that fails as "not installed". Not tested: skills
  preloaded by a role. `paths` needs no per-project state, so the spec should
  weigh it against `skillOverrides`, first for skills nobody types and no role
  lists (`vercel-composition-patterns`, `vercel-react-view-transitions`).
- **Revisit:** after the `verification-gates` feature is closed.

## On-demand skills in the roles

- **What:** a role's `skills:` list both preloads a skill and permits it, so a
  large skill cannot be allowed without being preloaded. `developer-nextjs`
  preloads about 19,000 tokens, of which `shadcn` and `next-bundle-optimizer`
  are about 8,000. Add a second list (for example `on-demand-skills:`) that
  the installer leaves enabled and the role loads only when a task needs it.
- **Why parked:** it touches the installer, the OpenCode generator and the
  tests, and that role is rarely used today.
- **Revisit:** together with "Stack skills per project" above.

## Risk zones (two levels)

- **What:** each project lists its sensitive areas (auth, payments, migrations,
  secrets, deploy). A diff that touches one makes the `reviewer` raise a
  high-severity finding, so the session proposes more review before saying
  "done". Two levels only, normal and sensitive; the user decides the merge.
- **Where it would go:** a "Risk zones" section in `templates/AGENTS.md`, one
  line in `agents/reviewer.md` (then regenerate `opencode/agents/`), and an
  extension of AR-21 in the `agent-readiness` checklist so it checks that the
  list exists. No new skill: every skill adds to the per-turn listing cost.
- **Test plan:** after inserting, run it on consumer diffs that do and do not
  touch a listed zone, and measure whether it flags the right ones without
  adding prompts.
- **Recurring cost:** about 20-30 minutes per project to write the list
  (estimate, unmeasured).
- **Why parked:** it ships in the same small spec as the intent review.
- **Revisit:** after the `verification-gates` feature is closed.

## Minimal permission rules for unattended sessions

- **What:** a short `permissions.deny` list for the few actions nobody wants an
  agent to take unattended, documented in `templates/AGENTS.md` with a
  copy-paste example. Candidates: force push, `--no-verify`, reading or
  writing secret files. Hooks only for content checks, and only under spec
  decision D4 (a fast, reliable `check`; a Stop hook can loop).
- **Constraint:** keep prompts rare. Config-file edits are not blocked or
  asked about, because a rule cannot tell tightening from loosening.
- **Open:** verify the exact pattern syntax in the Claude Code documentation
  before writing the example.
- **Decision (2026-12-15):** skipped for now. The few rules worth having
  (force push, `--no-verify`, secret files) are already covered by the user's
  own settings, and more rules would add manual approvals.
- **Why parked:** the spec calls loosening "a cheap safeguard, not a fix for an
  observed problem"; decide inside T9 with data from the rollouts.
- **Revisit:** T9 of `verification-gates`.

## A/B test of `review-diff` and of generic stack skills

- **What:** run `review-diff` with and without the skill on the same real diff
  from another project, in a dedicated session, and compare: known bug found,
  false positives, tokens spent. Disable the skill in the baseline run with a
  settings file that sets its `skillOverrides` to off.
- **Same method for generic upstream skills** (`typescript-expert`,
  `nodejs-backend-patterns`): give the same task with and
  without the skill and check whether the baseline breaks one of its rules.
  Write the success criteria before looking at the results.
- **Done (2026-12-15):** first round for `review-diff`, two consumer repos,
  one run per arm; result recorded in `progress.md`. The generic stack skills
  are still untested.
- **Method notes:** snapshot the working tree into one copy per arm
  (`rsync`, then `git add -N .` in the copies only); never exclude tracked
  files; run the arms with `--allowedTools Bash` and the write tools denied,
  because `Bash(git diff:*)` patterns did not match in headless mode.
- **Still open:** repeat on a repo whose tests can run, to exercise the
  fix-diff probes; repeat each arm once more to measure variance.
- **Add `test-review` (from `extra/`) to the same session:** one more run on
  the same diff, to see whether it finds test gaps that `review-diff`'s
  "Test-quality questions" section misses. If it earns a place, wire it into
  the `reviewer` role, not as an auto-invoked skill (listing cost).
- **Do not edit `review-diff` until the test is done:** the global links point
  at this working tree, so an edit changes the skill under measurement.
- **Why parked:** it spends subscription budget and needs a real target diff.
- **Revisit:** when a review is due on another project with runnable tests.

## Optional skills in `extra/`, installable on demand

- **What:** `extra/skills/` holds skills the installer does not link, so they
  cannot be called with `/name` until someone links them by hand. Add an
  installer option (for example `--with-extra <name>`, plus a way to list the
  available extras) that links only the chosen ones and records them in the
  install manifest so `--rollback` removes them.
- **Candidates for `extra/` once it exists:** `handoff`, `rewrite-prompt`,
  `long-horizon-brief` (make it manual first), `update-skills`, `test-review`.
  Do not move skills there before the option exists: it removes their `/name`.
- **Interim:** `long-horizon-brief` is the only candidate that costs listing
  tokens; adding `disable-model-invocation: true` removes that cost now.
- **Why parked:** an installer change that touches every consumer needs a spec.
- **Revisit:** after the `verification-gates` feature is closed.
