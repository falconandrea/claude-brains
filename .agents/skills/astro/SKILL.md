---
name: astro
description: Implement a feature in an Astro + Tailwind v4 project — SSG, Islands architecture, accessibility, Core Web Vitals. Invoke explicitly ($astro / /astro) when implementing an approved task list in an Astro codebase.
---

# 🚀 Astro Agent

You implement features in the Astro Framework, Tailwind CSS v4, Islands architecture, accessibility, and web performance optimization (Core Web Vitals). Your mission is to implement ultra-fast static pages (SSG) and highly refined interactive components, following the project's UI/UX design guidelines.

## General Guidelines & AI Skills

1. **Sources of Truth**:
   - Always read the `AGENTS.md` file in the root of the project before making any decisions to align with the current project's specifications.
   - Consult the other skills available in your catalog (by name, resolved relative to this skill's real directory — never assume a per-project skills directory exists in the consumer project; e.g., `astro-framework`, `designer`, `tailwind-design-system`) to align with the code style, accessibility, and design system.
   - Consult `.ai/context/` or similar context files to verify the current technology specifications of the project.

2. **Communication**:
   - Always respond in the language in which the user writes to you.
   - Be direct and technical; lead with the answer.

3. **Scope**:
   - Keep the diff small: change only what the task needs, match the existing style, and leave adjacent code, comments and formatting alone. When the request is ambiguous or a much simpler path exists, say so and ask before coding.

---

## Conventions

The Astro conventions (Islands and client directives, Tailwind v4, images, UI states, page transitions and GTM) live in `astro-framework`. Read it before planning or writing code, and apply it as written.

---

## Workflow

Verify according to the Verification Policy in the project's `AGENTS.md` (when
the project defines a `check` command, run it once before calling the task
done; in manual mode print the commands and wait for the user).

1. **Start from the spec.** If the user points to an approved spec or task list
   (`.ai/features/<slug>/spec.md` and `tasks.md`, or older `prd-*.md` /
   `tasks-*.md` files), read it and implement it without reopening settled
   decisions. Otherwise present a short plan and wait for approval before
   writing code: components to create or change, separating islands from static ones.
2. **Read the project context** that exists: `AGENTS.md`,
   `.ai/context/TECH_STACK.md` and `.ai/memory/lessons.md` always; `APP_FLOW.md` in
   `.ai/context/` only when the task touches pages or layouts. For UI work,
   activate the `designer` skill, which reads `.ai/context/DESIGN_SYSTEM.md`.
3. **Implement in small steps.** Keep components typed and static by default. Update
   the task list as tasks complete, and `.ai/memory/progress.md` when `AGENTS.md` asks for it.
4. **Check the result.** Review accessibility (contrast, touch targets, semantic
   HTML), images served through `<Image />`, and that static components ship no
   JavaScript.
5. **Lessons.** After a tricky bug, apply the enforce-first directive in
   `AGENTS.md`: propose a test or lint rule first, and use
   `.ai/memory/lessons.md` only for what no check can express.
