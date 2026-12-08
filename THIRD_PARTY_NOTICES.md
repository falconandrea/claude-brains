# Third-party notices

The original content of this repository is licensed under the MIT License; see [`LICENSE`](LICENSE) (Copyright (c) 2026 Falcon Andrea).

The skills listed below under `.agents/skills/` and `extra/skills/` are third-party works. They were copied, adapted or derived from the upstream projects named here and keep their original licences and copyright notices, which are reproduced in the appendix. Nothing in the root `LICENSE` relicenses them. Skills without a row below are original work, covered by the repository's MIT licence (see [`LICENSE`](LICENSE)).

Provenance was reconstructed from `skills-lock.json`, each skill's `SKILL.md` frontmatter and licence files, and by comparing the local files with the upstream repositories on GitHub. Status values: **verified** means an upstream file matching the skill's name and content was found and the upstream licence text was fetched; a note reference means the origin is verified but the licence evidence has a caveat explained in [Notes](#notes). Local copies may be older or adapted versions of the upstream files.

## Skills

| Skill | Upstream source | Licence (SPDX) | Copyright holder | Status |
|---|---|---|---|---|
| `agent-readiness` | https://github.com/alfonsograziano/skills (`skills/aine-readiness-analyzer`), derived | MIT | Alfonso Graziano | verified |
| `api-designer` | https://github.com/Jeffallan/claude-skills (`plugin/skills/api-designer`) | MIT | Not named in licence (author: Jeffallan) | verified, see note N6 |
| `codebase-design` | https://github.com/mattpocock/skills (`skills/engineering/codebase-design`) | MIT | Matt Pocock | verified |
| `diagnosing-bugs` | https://github.com/mattpocock/skills (`skills/engineering/diagnosing-bugs`) | MIT | Matt Pocock | verified |
| `domain-modeling` | https://github.com/mattpocock/skills (`skills/engineering/domain-modeling`) | MIT | Matt Pocock | verified |
| `emil-design-eng` | https://github.com/emilkowalski/skills (`skills/emil-design-eng`) | MIT | Emil Kowalski | verified |
| `find-skills` | https://github.com/vercel-labs/skills (`skills/find-skills`) | MIT | Vercel, Inc. | verified |
| `frontend-design` | https://github.com/anthropics/skills (`skills/frontend-design`) | Apache-2.0 | Not stated in the licence file | verified, see note N3 |
| `grill-with-docs` | https://github.com/mattpocock/skills (`skills/engineering/grill-with-docs`) | MIT | Matt Pocock | verified |
| `grilling` | https://github.com/mattpocock/skills (`skills/productivity/grilling`) | MIT | Matt Pocock | verified |
| `html-report` | https://github.com/alfonsograziano/skills (`skills/create-html-report`), derived | MIT | Alfonso Graziano | verified |
| `humanizer` | https://github.com/blader/humanizer (v2.11.0 base); additional material from alfonsograziano/skills (`write-without-slop`, `remove-ai-slop`) | MIT | Siqi Chen; Alfonso Graziano | verified, see note N9 |
| `i-have-adhd` | https://github.com/ayghri/i-have-adhd (`skills/i-have-adhd`) | MIT | Ayoub Ghriss | verified |
| `improve-animations` | https://github.com/emilkowalski/skills (`skills/improve-animations`) | MIT | Emil Kowalski | verified |
| `improve-codebase-architecture` | https://github.com/mattpocock/skills (`skills/engineering/improve-codebase-architecture`) | MIT | Matt Pocock | verified |
| `karpathy-guidelines` | https://github.com/multica-ai/andrej-karpathy-skills (formerly forrestchang/andrej-karpathy-skills; `skills/karpathy-guidelines`) | MIT (declared) | Not stated (author: forrestchang per plugin.json) | verified, see note N8 |
| `laravel-best-practices` | https://github.com/laravel/boost (`.ai/laravel/skill/laravel-best-practices`) | MIT | Taylor Otwell | verified |
| `laravel-permission-development` | https://github.com/spatie/laravel-permission (`resources/boost/skills/laravel-permission-development`) | MIT | Spatie bvba | verified |
| `livewire-development` | https://github.com/laravel/boost (`.ai/livewire/*/skill/livewire-development`) | MIT | Taylor Otwell | verified |
| `next-bundle-optimizer` | https://github.com/vercel/next.js (`skills/next-bundle-optimizer`) | MIT | Vercel, Inc. | verified, see note N11 |
| `next-performance` | https://github.com/vercel/next.js (`skills/next-performance`) | MIT | Vercel, Inc. | verified, see note N11 |
| `nodejs-backend-patterns` | https://github.com/wshobson/agents (`plugins/javascript-typescript/skills/nodejs-backend-patterns`) | MIT | Seth Hobson | verified |
| `nodejs-best-practices` | https://github.com/vudovn/antigravity-kit (`.agents/skills/nodejs-best-practices`); redistributed via sickn33/agentic-awesome-skills | MIT | VUDOVN; Antigravity User | verified, see note N10 |
| `pest-testing` | https://github.com/laravel/boost (`.ai/pest/{3,4}/skill/pest-testing`, removed upstream in #769) | MIT | Taylor Otwell | verified, see note N2 |
| `ponytail-review` | https://github.com/DietrichGebert/ponytail (`skills/ponytail-review`), adapted | MIT | DietrichGebert | verified |
| `prototype` | https://github.com/mattpocock/skills (`skills/engineering/prototype`) | MIT | Matt Pocock | verified |
| `react-doctor` | https://github.com/millionco/react-doctor (`skills/react-doctor`) | Modified MIT (NOASSERTION) | Million Software, Inc. | verified, see note N4 |
| `research` | https://github.com/mattpocock/skills (`skills/engineering/research`) | MIT | Matt Pocock | verified |
| `resolving-merge-conflicts` | https://github.com/mattpocock/skills (`skills/engineering/resolving-merge-conflicts`, since removed upstream) | MIT | Matt Pocock | verified, see note N2 |
| `review-animations` | https://github.com/emilkowalski/skills (`skills/review-animations`) | MIT | Emil Kowalski | verified |
| `review-codebase` | https://github.com/mattpocock/skills (`skills/engineering/code-review`) | MIT | Matt Pocock | verified |
| `security-reviewer` | https://github.com/Jeffallan/claude-skills (`plugin/skills/security-reviewer`) | MIT | Not named in licence (author: Jeffallan) | verified, see notes N6, N7 |
| `shadcn` | https://github.com/shadcn-ui/ui (`skills/shadcn`) | MIT | shadcn | verified |
| `socialite-development` | https://github.com/laravel/socialite (`resources/boost/skills/socialite-development`) | MIT | Taylor Otwell | verified |
| `sql-pro` | https://github.com/Jeffallan/claude-skills (`plugin/skills/sql-pro`) | MIT | Not named in licence (author: Jeffallan) | verified, see note N6 |
| `supabase-postgres-best-practices` | https://github.com/supabase/agent-skills (`skills/supabase-postgres-best-practices`) | MIT | Supabase | verified |
| `tailwind-design-system` | https://github.com/wshobson/agents (`plugins/frontend-mobile-development/skills/tailwind-design-system`) | MIT | Seth Hobson | verified |
| `tailwindcss-development` | https://github.com/laravel/boost (`.ai/tailwindcss/*/skill/tailwindcss-development`) | MIT | Taylor Otwell | verified |
| `tdd` | https://github.com/mattpocock/skills (`skills/engineering/tdd`) | MIT | Matt Pocock | verified |
| `test-master` | https://github.com/Jeffallan/claude-skills (`plugin/skills/test-master`); TDD material adapted from obra/superpowers | MIT | Not named in licence (author: Jeffallan); Jesse Vincent | verified, see note N6 |
| `to-spec` | https://github.com/mattpocock/skills (`skills/engineering/to-spec`) | MIT | Matt Pocock | verified |
| `to-tickets` | https://github.com/mattpocock/skills (`skills/engineering/to-tickets`) | MIT | Matt Pocock | verified |
| `typescript-expert` | https://github.com/davila7/claude-code-templates (`cli-tool/components/skills/development/typescript-expert`); text originates from carlrannaberg/claudekit; redistributed via sickn33/agentic-awesome-skills | MIT | Daniel (San) Ávila; claudekit contributors; Antigravity User | verified, see note N10 |
| `ui-ux-pro-max` | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill (`.claude/skills/ui-ux-pro-max`) | MIT | Next Level Builder | verified |
| `vercel-composition-patterns` | https://github.com/vercel-labs/agent-skills (`skills/composition-patterns`) | MIT (declared) | Vercel (named as author; no copyright line upstream) | verified, see note N5 |
| `vercel-react-best-practices` | https://github.com/vercel-labs/agent-skills (`skills/react-best-practices`) | MIT (declared) | Vercel (named as author; no copyright line upstream) | verified, see note N5 |
| `vercel-react-view-transitions` | https://github.com/vercel-labs/agent-skills (`skills/react-view-transitions`) | MIT (declared) | Vercel (named as author; no copyright line upstream) | verified, see note N5 |
| `verification-before-completion` | https://github.com/obra/superpowers (`skills/verification-before-completion`) | MIT | Jesse Vincent | verified |
| `volt-development` | https://github.com/laravel/boost (`.ai/volt/skill/volt-development`) | MIT | Taylor Otwell | verified |
| `web-design-guidelines` | https://github.com/vercel-labs/agent-skills (`skills/web-design-guidelines`) | MIT (declared by repo README) | Vercel (named as author; no copyright line upstream) | verified, see note N5 |
| `webapp-testing` | https://github.com/anthropics/skills (`skills/webapp-testing`) | Apache-2.0 | Not stated in the licence file | verified, see note N3 |
| `writing-for-agents` | https://github.com/mattpocock/skills (`skills/productivity/writing-for-agents`) | MIT | Matt Pocock | verified |

## Notes

- **N2 - removed upstream.** The skill no longer exists at upstream HEAD. The
  match was verified against the last upstream revision that contained it
  (`resolving-merge-conflicts`: identical to the revision before commit
  `daa01d8a`; `pest-testing`: matching frontmatter in laravel/boost before
  PR #769).
- **N3 - Apache-2.0, holder not stated.** The `LICENSE.txt` shipped upstream
  (and in each skill folder here, identical) is the unfilled Apache 2.0 text
  with no copyright line. The skills are published by Anthropic in
  `anthropics/skills`, whose README states that many skills are Apache 2.0.
  Keep `LICENSE.txt` in both folders and preserve any NOTICE if one appears.
- **N4 - non-standard licence.** `millionco/react-doctor` uses a "Modified
  MIT" licence that requires prior written permission for (1) using the
  Software or derivatives as training, fine-tuning or evaluation data, or as
  input to a pipeline that trains or improves AI models, and (2) selling it or
  offering it as a paid, hosted or managed service. GitHub reports it as
  NOASSERTION (not an OSI-approved licence). Publishing the skill text is
  permitted, but downstream users inherit these restrictions; review before
  publication.
- **N5 - licence declared, no licence file.** `vercel-labs/agent-skills` has no
  LICENSE file; its README ends with "## License: MIT" and three of the four
  skills declare `license: MIT` in frontmatter (`web-design-guidelines`
  declares none). No copyright line exists; "Vercel" is taken from
  `metadata.author`. Ask the upstream maintainers to add a LICENSE file, or
  treat the declaration as the licence grant.
- **N6 - holder not named.** The `Jeffallan/claude-skills` LICENSE reads
  "Copyright (c) 2025" with no holder. The skills name `https://github.com/Jeffallan`
  as author. The local folders match upstream name, description, author and
  version; the exact installed revision is not recorded.
- **N7 - unverified claim.** `security-reviewer` states that evidence and
  classification rules were adapted (method only, no files imported) from a
  Cloudflare "security-audit" skill (MIT, commit `c1c8a8c1...`). That commit
  was not found in `cloudflare/skills`, so the reference could not be
  verified and no Cloudflare licence text is reproduced here.
- **N8 - licence declared, no licence file.** The repository README says
  "License: MIT" and `.claude-plugin/plugin.json` has `"license": "MIT"` with
  author `forrestchang`, but there is no LICENSE file and no copyright line.
  The local copy is an earlier revision of the upstream skill.
- **N9 - licence notice missing in folder.** `extra/skills/humanizer` ships
  `LICENSE.alfonso` only. Its base text comes from `blader/humanizer`
  (version 2.11.0 matches the local `metadata.version`), whose MIT notice
  (Siqi Chen) is reproduced in the appendix below but is not stored in the
  skill folder.
- **N10 - redistribution chain.** `typescript-expert`: the bundled script is
  byte-identical to `davila7/claude-code-templates`; the SKILL.md frontmatter
  (`source: community`) matches the `sickn33/agentic-awesome-skills` catalogue,
  and the text originates in the `claudekit` TypeScript expert agent (same
  opening paragraph; derivation by davila7 is inferred, not proven).
  `nodejs-best-practices`: matches the `vudovn/antigravity-kit` text with the
  `sickn33/agentic-awesome-skills` frontmatter and "When to Use" section added.
  All licences in the chain are MIT and reproduced below.
- **N11 - MIT, 2025 notice.** `vercel/next.js` ships `license.md` (MIT,
  "Copyright (c) 2025 Vercel, Inc."), reproduced in A22. The skills live in its
  `skills/` folder and replace the earlier `next-best-practices` skill, which
  was removed from the catalog because its upstream carried no licence.

## Appendix: licence texts

One full text per distinct licence and copyright holder. The skill folders that already carry their own licence file (for example `LICENSE`, `LICENSE.txt`, `LICENSE.obra`, `LICENSE.alfonso`) keep it; the texts below are fetched from the upstream repositories.

### A1. MIT - Matt Pocock

Applies to: `codebase-design`, `diagnosing-bugs`, `domain-modeling`, `grill-with-docs`, `grilling`, `improve-codebase-architecture`, `prototype`, `research`, `resolving-merge-conflicts`, `review-codebase`, `tdd`, `to-spec`, `to-tickets`, `writing-for-agents`.

```text
MIT License

Copyright (c) 2026 Matt Pocock

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A2. MIT - Alfonso Graziano

Applies to: `agent-readiness`, `html-report`, `humanizer`.

```text
MIT License

Copyright (c) 2026 Alfonso Graziano

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A3. MIT - Vercel, Inc.

Applies to: `find-skills`. The 2025 notice for `vercel/next.js` is in A22.

```text
MIT License

Copyright (c) 2026 Vercel, Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A4. MIT - Ayoub Ghriss

Applies to: `i-have-adhd`.

```text
MIT License

Copyright (c) 2026 Ayoub Ghriss

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A5. MIT - Jesse Vincent

Applies to: `test-master`, `verification-before-completion`.

```text
MIT License

Copyright (c) 2025 Jesse Vincent

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A6. MIT - DietrichGebert

Applies to: `ponytail-review`.

```text
MIT License

Copyright (c) 2026 DietrichGebert

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A7. MIT - copyright holder not named (Jeffallan/claude-skills)

Applies to: `api-designer`, `security-reviewer`, `sql-pro`, `test-master`.

```text
MIT License

Copyright (c) 2025

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A8. MIT - Taylor Otwell

Applies to: `laravel-best-practices`, `livewire-development`, `pest-testing`, `socialite-development`, `tailwindcss-development`, `volt-development`.

```text
The MIT License (MIT)

Copyright (c) Taylor Otwell

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

### A9. MIT - Spatie bvba

Applies to: `laravel-permission-development`.

```text
The MIT License (MIT)

Copyright (c) Spatie bvba <info@spatie.be>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

### A10. MIT - Supabase

Applies to: `supabase-postgres-best-practices`.

```text
MIT License

Copyright (c) 2026 Supabase

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A11. MIT - shadcn

Applies to: `shadcn`.

```text
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A12. MIT - Seth Hobson

Applies to: `nodejs-backend-patterns`, `tailwind-design-system`.

```text
MIT License

Copyright (c) 2024 Seth Hobson

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE. 
```

### A13. MIT - Next Level Builder

Applies to: `ui-ux-pro-max`.

```text
MIT License

Copyright (c) 2024 Next Level Builder

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A14. MIT - Emil Kowalski

Applies to: `emil-design-eng`, `improve-animations`, `review-animations`.

```text
MIT License

Copyright (c) 2026 Emil Kowalski

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A15. MIT - Siqi Chen

Applies to: `humanizer`.

```text
MIT License

Copyright (c) 2025 Siqi Chen

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A16. MIT - Daniel (San) Ávila

Applies to: `typescript-expert`.

```text
MIT License

Copyright (c) 2025 Daniel (San) Ávila

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A17. MIT - claudekit contributors

Applies to: `typescript-expert`.

```text
MIT License

Copyright (c) 2024 claudekit contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A18. MIT - Antigravity User

Applies to: `nodejs-best-practices`, `typescript-expert`.

```text
MIT License

Copyright (c) 2026 Antigravity User

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A19. MIT - VUDOVN

Applies to: `nodejs-best-practices`.

```text
MIT License

Copyright (c) 2026 VUDOVN

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### A20. Apache-2.0 - copyright holder not stated (anthropics/skills)

Applies to: `frontend-design`, `webapp-testing`.

```text
                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS
```

### A21. Modified MIT (no SPDX id) - Million Software, Inc.

Applies to: `react-doctor`.

```text
Modified MIT License

Copyright (c) 2026 Million Software, Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Our only modification is that the following uses require prior written
permission from the copyright holder. To request permission, contact
founders@million.dev.

1. Using the Software, its source code, or any derivative works thereof, in
   whole or in part, as training, fine-tuning, or evaluation data, or as input
   to any automated pipeline for training or improving any machine learning
   model or AI system.

2. Selling the Software, or offering it to third parties as a paid, hosted, or
   managed product or service (including any commercial API or SaaS offering)
   whose value derives entirely or substantially from the Software.
```

### A22. MIT - Vercel, Inc. (vercel/next.js)

Applies to: `next-bundle-optimizer`, `next-performance`.

```text
The MIT License (MIT)

Copyright (c) 2025 Vercel, Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
