# Local patches to upstream skills

This file documents local patches applied to upstream skills in `.agents/skills/`.

## Matt Pocock skills: local path remap

The `mattpocock/skills` skills in `.agents/skills/` are patched to use this repo's `.ai/` layout instead of Matt's defaults:

- `CONTEXT.md` (root glossary) → `.ai/context/GLOSSARY.md`
- `docs/adr/` → `.ai/adr/` (created lazily on first ADR)
- `docs/agents/issue-tracker.md` → `.ai/agents/issue-tracker.md`
- `.scratch/<feature>/` (local tickets) → `.ai/features/<feature>/`

`npx skills update` overwrites local edits to skill files: re-apply this remap after every update.
