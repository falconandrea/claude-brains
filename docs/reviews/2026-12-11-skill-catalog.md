# Skill catalog review, 2026-12-11

The project is worth maintaining. Its strongest contribution is the way its skills guide decisions during planning, diagnosis, verification and knowledge capture. I would keep that structure and focus maintenance on conflicting instructions, duplicated stack guidance and rules that age with framework versions.

This review surveyed the 68-skill inventory and examined a sample of process, Astro and Next.js skills alongside their roles. At review time, `npm test` reported 43 passing tests, zero failures and zero skips. The observations below come from reading the instructions. Their effect on real agent sessions still needs measurement. The suggested changes are proposals awaiting review.

## 1. Preserve skills that ask for evidence

[review-codebase](../../.agents/skills/review-codebase/SKILL.md) asks which plausible regression would make a test fail, where its expected value comes from and what would disprove a review finding. These questions help a reviewer decide whether a test protects an actual requirement. Its name suggests a whole-project assessment, although its procedure requires a Git base and a diff. Consider naming it `review-diff`.

[next-performance](../../.agents/skills/next-performance/SKILL.md) asks the agent to distinguish server response time from browser work before choosing an optimization. [solution-capture](../../.agents/skills/solution-capture/SKILL.md) requires a verified diagnosis before recording a lasting lesson. Both give the agent a concrete reason to reconsider its first interpretation.

## 2. Resolve a contradiction in the Next.js and Astro roles

Both [developer-nextjs](../../agents/developer-nextjs.md) and [developer-astro](../../agents/developer-astro.md) restrict the agent to their listed skills. Their respective [Next.js](../../.agents/skills/nextjs/SKILL.md) and [Astro](../../.agents/skills/astro/SKILL.md) skills require it to activate `karpathy-guidelines`, which neither role lists. An agent following either role cannot satisfy both instructions. The suite passed with this contradiction present.

This would be my first correction. Remove the mandatory activation from the stack skills and let each role own the decision to include it. A targeted check could catch future mandatory skill references that a role forbids.

## 3. Revisit version-sensitive and generic instructions

The Next.js skill prescribes `priority` for LCP images. Next.js deprecated that property in version 16 in favor of `preload`. A global substitution would create the reverse compatibility problem for older projects. State the performance goal and direct the agent to select an API supported by the installed version. [Local image guidance](../../.agents/skills/nextjs/SKILL.md) · [Next.js Image documentation](https://nextjs.org/docs/app/api-reference/components/image#priority)

The Astro and Next.js skills both describe the agent as a “world-class software architect” and repeat a list of English words to avoid. I would remove this shared prose first. It adds maintenance in two places and gives little guidance on implementation decisions.

## 4. Judge overlap by the decision each skill owns

Keep [spec-and-tasks](../../.agents/skills/spec-and-tasks/SKILL.md) and [to-spec](../../.agents/skills/to-spec/SKILL.md). The former resolves open questions and produces an approved plan. The latter turns an already discussed decision into a publishable specification without repeating the interview. Likewise, the performance skill locates a bottleneck and can hand browser-side investigation to [next-bundle-optimizer](../../.agents/skills/next-bundle-optimizer/SKILL.md).

Review the boundary between [astro](../../.agents/skills/astro/SKILL.md) and [astro-framework](../../.agents/skills/astro-framework/SKILL.md). The Astro role loads both, and both cover Islands, Tailwind and component structure. A simpler arrangement would put the implementation workflow in the role and assign the technical conventions to one skill.

## 5. Measure skill effectiveness on real tasks

The [catalog tests](../../tests/repo.test.ts) and [installation tests](../../tests/global-install.test.ts) cover valuable properties including repeatable installation, conflict preservation, rollback, valid references and generated OpenCode roles. Deciding which skills earn their maintenance cost calls for evidence about agent behavior as well.

Choose three previously solved requests. Run each with and without the candidate skill under comparable conditions, defining success before inspecting the answers. For a performance diagnosis, one criterion could be whether the agent correctly locates the delay on the server or in the browser and cites a measurement supporting that conclusion. Reuse those cases when changing a skill or model.
