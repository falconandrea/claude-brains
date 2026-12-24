# TypeScript recipe (Next.js, Astro, Node)

Observed on consumers in December 2026 with TypeScript 5.9 to 6.0, ESLint 9
to 10, Prettier 3, Biome 2, Vitest 4 to 5 and Astro 5. Re-run the step 2
baseline in each project rather than trusting these numbers.

## Composition

Chain the existing scripts with the project's package manager, and add only
the missing pieces:

| Stack | `check` |
|---|---|
| Next.js | `tsc --noEmit && eslint . && vitest run` |
| Astro | `astro check && eslint . && prettier --check . && vitest run` |
| Node with ESLint | `tsc --noEmit && eslint . && prettier --check . && vitest run` |
| Node with Biome | `tsc --noEmit && biome check . --reporter=summary && vitest run` |

Keep the project's own tools: a Biome project does not gain ESLint, and a
project on pnpm keeps pnpm. Every step above was measured at under 10 s on
the observed consumers.

## Output volume

- **Vitest 4.1** run inside Claude Code (`AI_AGENT` and `CLAUDECODE` set):
  the default output was 9 lines for 590 passing tests. With both variables
  unset it was 177 lines. `--reporter=dot` made it larger (132 lines), so add
  no reporter flag.
- A failing Vitest run prints the test name, the assertion and the source
  lines, which is enough to fix it.
- A Vitest JSON report (`.vitest/json/output.json` observed) left in the tree
  fails the format step of the next run. Add `.vitest/` to `.gitignore` when
  the project writes one.
- ESLint warnings do not fail the gate: only `error`-level rules do.
  `--max-warnings=0` makes warnings fail too, and is a tightening to propose
  separately.
- **tsc, ESLint**: no output on success.
- **Biome**: `biome check` printed 192 lines on a failing tree;
  `--reporter=summary` cut that to 33. `--max-diagnostics=5` still printed
  133.
- **Prettier**: `--check` lists every unformatted file, one line each.
- **astro check**: about 16 lines on success. Hints count only in the summary
  line.

## React effect rules

`eslint-config-next` 16 enables the `eslint-plugin-react-hooks` 7 compiler
rules as errors, including `set-state-in-effect`, `purity`, `refs` and
`set-state-in-render` (confirmed on a consumer with
`eslint --print-config <file>`). Astro projects with React islands get them
by installing `eslint-plugin-react-hooks` 7 with its recommended config.
Confirm with `--print-config` in each project. This is the enforceable form of
"you might not need an effect", and it needs no custom wrapper convention.

Keep direct imports. `index.ts` barrels hurt bundle size (see
`vercel-react-best-practices`).

## Strictness

`strict` is on through `astro/tsconfigs/strict` or explicitly.
`noUncheckedIndexedAccess` is a tightening step: enable it with approval and
fix the errors it reveals, usually in a separate change. Parse external input
(API responses, env, form data, search params, stored JSON) with Zod at the
boundary.

## Lesson-derived checks

Deploy and configuration lessons become config-contract tests in Vitest that
read the config files and assert the invariant. Examples:
- the framework config keeps a required `trailingSlash` mode;
- an env value is redeclared in the runtime stage of the Dockerfile;
- the edge-cache header rule is still present.

Two contract tests proven in more than one project on Cloudflare Workers:
- `workers_dev` and `preview_urls` are both `false` at the top level of
  `wrangler.jsonc`, because `wrangler deploy` re-applies them over a dashboard
  change;
- `public/_headers` holds at most 100 rules, the Static Assets limit.

Strip comments before matching a source or config file, since prose can
satisfy the pattern. Prove each test fails on a mutation. Keep assertions
independent of the checkout path: a test that forbade the word `private` in
logs failed when the repository sat under `/private`.

Lessons about AI output integrity become tests over the merge or patch
logic.

## Optional tier

| Tool | Pays off when |
|---|---|
| knip | Unused files, exports or dependencies accumulate in a larger repository |
| fast-check | Pure logic with a large input space: parsers, formatters, pricing, patch merging |
| Playwright smoke as a separate `e2e` | A critical flow can break without a unit-level signal |
| Post-deploy smoke (`curl` on health, redirects, headers) | Deploy lessons recur; run it after deploy, outside `check` |
| dependency-cruiser | A real module structure exists and imports cross it |
| Stryker | One critical module, run on demand |
