# T5 — Overlap audit with Claude Code built-ins

Date: 2026-12-07. Claude Code 2.1.332. Goal: AC-10. Approved and applied
2026-12-07: `simplify` renamed to `cleanup`, `code-review` renamed to
`review-codebase`. The "Keep" rows need no change. The table records the state
before the renames.

## Sources

- Name resolution, <https://code.claude.com/docs/en/skills> ("Resolve skills
  that share a name"): versus a bundled skill, "Your skill, unless Claude Code
  reserves the name"; versus a built-in command, "your skill replaces the
  built-in command, but not its aliases". Reserved names: `ship`,
  `ship-local`, `steward`.
- Bundled skills and built-in commands:
  <https://code.claude.com/docs/en/commands>. The rows after `/reload-plugins`
  were read from a summary of the page, not verbatim (marked *summary* below).
- Observed in this session: the skill listing shows one `simplify` and one
  `code-review`, both with the catalog's description. The bundled versions do
  not appear.

## Shadowing (same name)

| Catalog skill | Built-in | Observed behavior | Proposed action |
|---|---|---|---|
| `simplify` (local, not in lock) | bundled skill `/simplify` (*summary*) | Catalog wins: `/simplify` runs a mechanical formatter/cleanup pass instead of the bundled review. Claude Code's own guidance ("run `/simplify` right before commit") therefore runs the catalog skill. | Renamed to `cleanup`. |
| `code-review` (local, adopted) | bundled skill `/code-review`, alias `/review` | Catalog wins for `/code-review`; `/review` still runs the bundled skill. `/code-review ultra` (multi-agent cloud review) is shadowed too. Used by the `reviewer` role and `profiles/common.list`. | Renamed to `review-codebase`; role, OpenCode agent and profile updated. |

## Functional overlap (different names, no shadowing)

| Catalog skill | Built-in | Overlap | Proposed action |
|---|---|---|---|
| `security-reviewer` | command `/security-review` (*summary*) | Both review security; the built-in looks at the diff, the catalog skill does full audits. | Keep. |
| `setup` | command `/init` | Both bootstrap project context: `/init` writes `CLAUDE.md`, `setup` writes `.ai/context/*`. | Keep. |
| `diagnosing-bugs` | bundled `/debug` | Name only: `/debug` troubleshoots Claude Code from its debug log. | Keep. |
| `verification-before-completion` | bundled `/verify`, `/run` | `/verify` runs the app to check a change; the catalog skill is a discipline rule (evidence before claims). | Keep. |
| `webapp-testing` | bundled `/run`, `/verify`, `/claude-in-chrome` | Driving a local web app with Playwright. | Keep; review later if `/run` covers the use. |
| `research` | bundled workflow `/deep-research` | Both research; `research` writes findings into the repo. | Keep. |

`start`, `handoff`, `prototype` and `find-skills` match no documented built-in
name. The extras (`humanizer`, `ponytail-review`, `test-review`,
`update-skills`) overlap with nothing.
