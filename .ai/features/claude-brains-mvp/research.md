Mode: research

# T3 research: unchecked harness facts

Retrieved 2026-12-06. Goal: AC-8. Marks: VERIFIED (stated by a primary source, or
read in upstream source at the cited ref), UNVERIFIED (not found, or only
inferred). Sections separate upstream facts, local evidence and inferences.

Local versions: Claude Code 2.1.332, OpenCode v2.4.3 (latest tag v2.4.5), Codex CLI 0.174.0.
Note: opencode.ai/docs now documents OpenCode V2 (`plugins`, `permissions` arrays);
the old V1 docs are under opencode.ai/v1/docs. Local OpenCode is V2.

## Claims taken from the old README (earlier catalog, final tag)

| # | Old claim | Result |
|---|---|---|
| C1 | Codex and OpenCode both discover `~/.agents/skills` | VERIFIED for both (Q8) |
| C2 | Claude Code reads per-skill links in `~/.claude/skills` | VERIFIED (Q3) |
| C3 | OpenCode has a "higher-priority global skills directory" (`~/.config/opencode/skills`) | VERIFIED (Q8) |
| C4 | OpenCode agents live in `~/.config/opencode/agents/` as selectable primary agents | VERIFIED; `mode` defaults to `primary` (Q6) |
| C5 | OpenCode does not turn skill metadata into slash commands; `/spec-and-tasks` needed a command adapter in `~/.config/opencode/commands/` | VERIFIED (Q8) |
| C6 | `permission.skill: "deny"` in OpenCode blocks skill loading | VERIFIED in V2 with changed syntax: `permissions: [{action:"skill", resource, effect:"deny"}]`, per agent allowed (Q8) |
| C7 | Codex follows symlinked skill folders, invokes with `$skill` | VERIFIED (Q8) |
| C8 | "No new Codex agent definitions" | Outdated: Codex supports custom agents as TOML (Q6) |
| C9 | A same-name project skill suppresses `$name` injection in Codex | UNVERIFIED (not found in Codex docs) |
| C10 | `CLAUDE.md` containing `@AGENTS.md` is how Claude Code gets AGENTS.md | Superseded for Claude Code >= 2.1.277 (Q4) |
| C11 | Skill changes reach open sessions without reinstall | UNVERIFIED, not checked in this research |

## Claude Code

### Q1 Subagent skill preload. VERIFIED
Upstream:
- Frontmatter field `skills`: "Skills to preload into the subagent's context at startup. The full skill content is injected, not only the description. Subagents can still invoke unlisted project, user, and plugin skills through the Skill tool". https://code.claude.com/docs/en/sub-agents (frontmatter table)
- "up to the first 32 distinct names in the list. This field controls which skills are preloaded, not which skills the subagent can access". Same page, "Preload skills into subagents".
- To block skill invocation: "omit `Skill` from the `tools` list or add it to `disallowedTools`". Same page.
- Skills with `disable-model-invocation: true` cannot be preloaded; missing or disabled skills are skipped with a debug-log warning. Same page.
- A subagent starts with fresh context and "doesn't see ... the skills you've already invoked". Same page, "What loads at startup".
Inference: a role gets only its skills' bodies via `skills:` plus `disallowedTools: Skill`. Without that, the 67 global names stay reachable. Whether the listing of names is still shown to a subagent with the Skill tool is UNVERIFIED (implied by the "can still invoke" sentence).

### Q2 `claude --agent <name>`. VERIFIED
- "Pass `--agent <name>` to start a session where the main thread itself takes on that subagent's tool restrictions and model"; the agent prompt replaces the default system prompt; CLAUDE.md files still load. `agent` in `.claude/settings.json` sets a project default; the flag overrides it. https://code.claude.com/docs/en/sub-agents (invoke subagents explicitly)
- UNVERIFIED: whether the `skills:` preload (and `disallowedTools: Skill`) apply when the agent is the main session. The docs mention main-session behavior for `mcpServers`, `hooks`, `initialPrompt` and `omitClaudeMd` (ignored there), not for `skills`. Needs a real session test (AC-9).

### Q3 Hiding or disabling global skills per project. VERIFIED (no whole-directory switch)
Upstream (https://code.claude.com/docs/en/skills):
- `skillOverrides` in settings: values `on`, `name-only`, `user-invocable-only`, `off`; `off` hides the skill from Claude and the `/` menu; matched by skill name; written by `/skills` to `.claude/settings.local.json`; plugin skills unaffected.
- Permission rules: `Skill` (all) or `Skill(name)` / `Skill(name *)` in `deny`.
- Frontmatter `disable-model-invocation: true`.
- No documented setting that excludes all of `~/.claude/skills`; per-skill entries are needed.
- Discovery paths listed: enterprise, `~/.claude/skills`, `.claude/skills`, nested, `--add-dir`, plugin. `.agents/skills` is not listed (UNVERIFIED that it is never read).
- Name conflicts: enterprise over personal over project.
Local: `~/.claude/skills` holds 68 entries (symlinks into this repo plus `diagnose/`).

### Q4 AGENTS.md. VERIFIED
Upstream (https://code.claude.com/docs/en/memory#agents-md):
- Reading AGENTS.md directly "requires Claude Code v2.1.277 or later".
- Default: AGENTS.md is read only if no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` exists in the working directory or above; otherwise only the CLAUDE.md files load. `~/.claude/CLAUDE.md` and `.claude/rules/` do not count.
- A `CLAUDE.md` that imports `@AGENTS.md` still works.
- Setting "Project instructions" (`/config`): `claude-md-or-agents-md` (default), `claude-md-and-agents-md`, `claude-md`, `managed-only`. In a file: `pluginConfigs."cc-plugin-agents-md@builtin".options.instructionFiles`, read only from user, `--settings` or managed settings, ignored in project/local files.
- Not read: `AGENTS.local.md`, `AGENTS.override.md`, anything under `.agents/`.
- Subagents get the loaded AGENTS.md files too (sub-agents page, "What loads at startup").
Local: version 2.1.332 is above 2.1.277. This repo has `CLAUDE.md` with `@AGENTS.md`.
Inference: `CLAUDE.md` + `@AGENTS.md` is no longer required, but it stays correct, works on older versions, and is required if a `CLAUDE.local.md` exists (it would otherwise hide AGENTS.md).

### Q5 User-level agents and conflicts. VERIFIED
Upstream (https://code.claude.com/docs/en/sub-agents, scope table): user agents live in `~/.claude/agents/`. Priority, highest first: managed settings, `--agents` flag, `.claude/agents/` (project), `~/.claude/agents/` (user), plugin `agents/`. "When multiple subagents share the same name, Claude Code uses the one from the higher-priority location." Nested project dirs: the one closest to the working directory wins. Agent files need `name` and `description`; the filename need not match; `:` is reserved for plugin scoping. Plugin agents ignore `hooks`, `mcpServers`, `permissionMode`.
Local: `~/.claude/agents` does not exist yet.
Note the opposite order for skills: personal skill beats project skill; project agent beats user agent.

## OpenCode (V2 docs, source anomalyco/opencode)

### Q6 Subagents. VERIFIED
- Markdown files in `~/.config/opencode/agents/<name>.md` (global) or `.opencode/agents/<name>.md` (project; discovered from cwd up to root); nested path becomes ID, optional `name` overrides. Frontmatter: `description`, `mode` (`primary` default for custom, `subagent`, `all`), `model`, `permissions`, `steps`, `hidden`, `color`; body is the system prompt. JSONC `agents.<id>` also works. https://opencode.ai/docs/agents/
- Invocation: ask the primary agent ("Use the reviewer subagent ..."); subagents run in a child session with fresh context, in the background; a parent's `subagent` permission rules restrict which it can launch. Primary agents are Tab-selectable, `default_agent` sets the default. Same page.
- Built-ins: build, plan (primary); general, explore (subagent). Same page.
- Same-name conflicts between global and project agent files: UNVERIFIED (the page documents config merge order, not file precedence).
- No documented frontmatter field to preload skills into an agent (UNVERIFIED that none exists in source).
Codex (https://learn.chatgpt.com/docs/agent-configuration/subagents, redirect target of developers.openai.com/codex/subagents): TOML files in `~/.codex/agents/` or `.codex/agents/` with `name`, `description`, `developer_instructions`; skills inherit from the parent and a custom agent can only deny skills (`skills.config`), no allowlist.
Local: `~/.config/opencode/agents` does not exist (consistent with the agents lost at cutover).

### Q7 Hooks. VERIFIED (code plugins, not declarative)
- OpenCode: hooks exist only through plugins (TypeScript/JS packages or files in `~/.config/opencode/plugins/` and `.opencode/plugins/`, or the `plugins` array). Server plugins register hooks such as `ctx.session.hook("prompt" | "context" | "compaction" | "fork")` and `ctx.tool.hook("execute.before" | "execute.after")`. https://opencode.ai/docs/build/plugins and https://opencode.ai/docs/build/plugins/server, https://opencode.ai/docs/plugins/
- Codex: hooks exist, in `hooks.json` (`$CODEX_HOME`, `.codex/` for trusted projects, `/etc/codex/`) or `[hooks]` in `config.toml`; events include PreToolUse, PostToolUse, UserPromptSubmit, SessionStart, SubagentStart/Stop, Stop; on by default. https://learn.chatgpt.com/docs/hooks (redirect target of developers.openai.com/codex/hooks)
Local: OpenCode has `~/.config/opencode/plugins/{herdr-agent-state.js, rtk.ts}`. Their relation to hooks was not inspected.

### Q8 OpenCode skills, `/`, `$`, discovery. VERIFIED (docs and source), live TUI test UNVERIFIED
Upstream:
- Discovery table: global `~/.config/opencode/skills`; global compatibility `~/.claude/skills` and `~/.agents/skills`; project `.opencode/skills`; project compatibility `.claude/skills`, `.agents/skills` (searched from cwd up to root); extra paths or URLs via the `skills` array. https://opencode.ai/docs/skills/
- Precedence, low to high: built-in, `.claude/skills`, `.agents/skills`, `~/.config/opencode/skills`, project `.opencode/skills`, explicit config. Duplicate ID: later source wins. Same page.
- Rules: ID comes from the path, case-sensitive; skills without a `description` are not advertised; hidden dirs and `node_modules` skipped; depth limit 6; `opencode/autoinvoke: false` or `disable-model-invocation: true` hides from the model list. Same page.
- Loading: the model sees ID, name, description only and loads the body through the `skill` tool; "To load a skill yourself, mention it in your prompt as `@skill-id`." Same page.
- Per-agent allow/deny of skills: `permissions` with `action: "skill"`, `deny` "hides matching skills from the model and rejects loading"; same rules under `agents.<id>.permissions`. Same page.
- Slash commands come only from command files/config: `~/.config/opencode/commands/*.md`, `.opencode/commands/*.md`, `commands` in config. https://opencode.ai/docs/commands/
- Source, tag v2.4.3 (the local version): `packages/tui/src/component/prompt/autocomplete.tsx` builds skill completion entries as `"@" + skill.id` (kind "skill") in the `@` list; the `/` list is built only from keymap slash commands and server commands; there is no `$` trigger. https://github.com/anomalyco/opencode/blob/v2.4.3/packages/tui/src/component/prompt/autocomplete.tsx
- Source: `packages/core/src/config/discovery.ts` at v2.4.3 adds `~/.agents` and `~/.claude` as global roots; `config/plugin/skill-scan.ts` follows symlinks (stat of the target). https://github.com/anomalyco/opencode/blob/v2.4.3/packages/core/src/config/discovery.ts
Local: 67 symlinks in `~/.agents/skills`; `~/.config/opencode/skills` is empty; `opencode.json` has no skill permission rules; OpenCode CLI has no `debug skill` subcommand.
Inference for the 2026-12-06 observation: `/spec` and `$spec` showing nothing is expected, not a link failure. Skills should appear after typing `@` (for example `@spec-and-tasks`). UNVERIFIED in a live TUI session; test with `@spec` in OpenCode 2.4.3. Because OpenCode also scans `~/.claude/skills`, the same links would be found twice; the doc says a duplicate ID resolves to one skill.
Codex (https://learn.chatgpt.com/docs/build-skills, redirect target of developers.openai.com/codex/skills): user skills in `$HOME/.agents/skills`, repo `.agents/skills`, admin `/etc/codex/skills`; symlinks followed; `/skills` or `$` mentions; disable with `[[skills.config]] enabled=false` (path or name). Matches the local observation that `$spec-and-tasks` shows.

## Implications for T4

Evidence-based:
- Claude Code roles can load their own skills: agent file with `skills:` (full injection, max 32, no `disable-model-invocation` skills) plus `disallowedTools: Skill` gives a subagent that has only its skills. Without `disallowedTools`, the global skill names remain reachable. Keep `skills:` lists under 32 and check each listed skill is model-invocable.
- `claude --agent <role>` gives whole-session roles for tool and model limits. Whether `skills:` preload and `disallowedTools: Skill` also apply to a main-session agent is UNVERIFIED: AC-9 must observe it. If not, fallback is per-project `skillOverrides`/`Skill(name)` deny, which is the `setup-project` command of D11.
- User-level role files go in `~/.claude/agents/`; a project file with the same name overrides them (project beats user). Skills go the other way (personal beats project).
- OpenCode target (D1 needs a spec update first): skills are already found through `~/.agents/skills` and also `~/.claude/skills`, so no extra skill links are needed; do not expect `/` or `$` completion, use `@skill-id`. Role files become OpenCode agents in `~/.config/opencode/agents/`, but format differs from Claude Code (`mode`, `permissions` list; no preload field), so roles need either generated OpenCode files or a second file set. Per-role skill limits use `permissions` (`skill` deny `*`, then allow the role's IDs), and the body must tell the agent which skills to load with the skill tool because nothing is injected. Whether OpenCode ignores Claude-only frontmatter (`tools`, `skills`) is UNVERIFIED. Local config uses V1 key names (`plugin`, `mcp`) while the CLI is V2; check which syntax it accepts before writing config.
- Codex: custom agents are TOML in `~/.codex/agents/`, skills inherit and can only be denied, so a per-role allowlist is not supported; outside MVP scope (D1).
- Hooks differ per harness (Claude Code config, OpenCode code plugins, Codex `hooks.json`); a shared hook set is not portable.
- Not verified here: live behavior of any harness (no session was driven). All checks of AC-9 remain open.

## Live test: `claude --agent` with `skills:` (2026-12-06)

Local evidence, Claude Code 2.1.332, `claude -p --agent probe` in a throwaway
project with a haiku agent declaring `skills: [karpathy-guidelines]`. Tested in
print mode only; interactive mode was not tested. The answers come from the
model's own report of its context, not from a transcript dump.

- With `disallowedTools: Skill`: the agent reported no Skill tool, no skill
  listing and no `karpathy-guidelines` text. VERIFIED that `disallowedTools`
  applies to the main-session agent.
- Without `disallowedTools`: the agent reported the Skill tool and a listing of
  about 89 skills, with only the one-line description of `karpathy-guidelines`
  and not its full text. So `skills:` did NOT inject the full content when the
  agent runs as the main session.
- Inference: for `claude --agent` roles, `skills:` preloading cannot be relied
  on. A role must either name its skills in its prompt for the Skill tool, or
  be restricted with `disallowedTools`/`skillOverrides`. This closes the open
  point of Q2 for print mode; confirm once in an interactive session in T4.
