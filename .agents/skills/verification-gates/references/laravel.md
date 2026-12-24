# Laravel recipe

Observed on Laravel consumers in December 2026 with PHP 8.5, Pint, Larastan,
Pest and `laravel/pao`. Re-run the step 2 baseline in each project rather
than trusting these numbers.

## Composition

```json
"scripts": {
  "stan": "phpstan analyse --memory-limit=1G",
  "check": ["pint --test", "@stan", "@test"]
}
```

`@test` is the skeleton's `test` script (`config:clear`, then
`artisan test`). Add `--parallel` to the test step when the suite is slow.
Composer stops a script after 300 seconds by default. A longer gate needs
`"config": {"process-timeout": 0}` in `composer.json` or a split into a slow
command.

## Output volume

- With `laravel/pao` installed, Pint, PHPStan and Pest print one JSON line
  per tool when an agent runs them, for example
  `{"tool":"phpstan","result":"passed","errors":0}`. No flags are needed.
- Without pao, use `phpstan --no-progress --error-format=raw` and
  `pest --compact`. These flags were not observed on these consumers; check
  them in step 2.

Failing runs through pao give enough detail to fix the failure: PHPStan prints
file, line and message. Pest can print far too much, because a failed
assertion on a rendered page includes the whole HTML (123 KB observed for two
failed tests). Send the output to a file, then read the test names and the
start of each message instead of the full result.

A Pest run that aborts with a fatal error prints a full stack trace (about
24 KB observed), whatever the reporter. In the observed case the cause was an
unreachable database.

## Services

The test suites use the database from `.env`. With Sail that host (for
example `pgsql`) resolves only inside the containers. Run the gate as
`sail composer check`, or start the services first, and write that
prerequisite into `AGENTS.md`. When the database is unreachable, the test step
is reported as not run.

## Static analysis

The observed consumers run Larastan at level 5. Raise it one level at a time.
Generate a baseline once, with approval, for the errors that already exist
(`phpstan analyse --generate-baseline`). From then on, a new baseline entry
counts as loosening. A cold run took about 17 s and a cached run about 1 s.
Pint on a whole repository took about 30 s.

## Lesson-derived checks

Turn a recorded lesson into a Pest test when it states an invariant over
code. Examples:
- every queued job declares `$timeout`;
- jobs that call costly APIs implement `ShouldBeUnique`;
- `env()` is used only under `config/`.

Use `arch()` expectations where they fit, and a plain test that reflects over
the classes otherwise. Start module boundaries with `arch()->preset()->laravel()`
and `arch()->preset()->security()`, then one rule per real boundary.

## Optional tier

| Tool | Pays off when |
|---|---|
| `shipmonk/dead-code-detector` (PHPStan extension) | Old code paths linger next to their replacements |
| Pest datasets over edge cases | Parsers, money, dates, scoring and other calculations |
| Pest browser tests | A critical flow broke in production and no test covered it |
| Rector | Framework or PHP upgrades and other repository-wide rewrites |
| Infection | One or two critical modules, run on demand |
