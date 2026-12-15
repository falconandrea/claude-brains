/**
 * Tests that guard the repository itself: profile manifests must point at real
 * skills, skill frontmatter and provenance must stay consistent, and the
 * catalog must carry no reference to the Pi runtime it was copied from.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PROFILES_DIR = join(ROOT, "profiles");
const SKILLS_DIR = join(ROOT, ".agents", "skills");

const realSkills = (): Set<string> =>
  new Set(
    readdirSync(SKILLS_DIR, { withFileTypes: true })
      .filter((d) => (d.isDirectory() || d.isSymbolicLink()) && existsSync(join(SKILLS_DIR, d.name, "SKILL.md")))
      .map((d) => d.name),
  );

const listProfiles = (): string[] =>
  readdirSync(PROFILES_DIR)
    .filter((f) => f.endsWith(".list"))
    .map((f) => f.slice(0, -".list".length))
    .sort();

/**
 * Profile format: `# comment`, `@include <profile>`, `<skill-name>`.
 * Includes resolve recursively; duplicates keep first-occurrence order.
 */
const resolveProfile = (profile: string): string[] => {
  const skills: string[] = [];
  const seen = new Set<string>();
  const visited = new Set<string>();
  const visit = (name: string): void => {
    if (visited.has(name)) return;
    visited.add(name);
    const path = join(PROFILES_DIR, `${name}.list`);
    assert.ok(existsSync(path), `profile '${name}' not found (looked for ${path})`);
    for (const raw of readFileSync(path, "utf8").split("\n")) {
      const line = raw.trim();
      if (line === "" || line.startsWith("#")) continue;
      if (line.startsWith("@include ")) {
        visit(line.slice("@include ".length).trim());
        continue;
      }
      const skill = line.replace(/\.md$/, "");
      if (!seen.has(skill)) {
        seen.add(skill);
        skills.push(skill);
      }
    }
  };
  visit(profile);
  return skills;
};

const frontmatterOf = (skill: string): string =>
  readFileSync(join(SKILLS_DIR, skill, "SKILL.md"), "utf8").match(/^---\n(.*?)\n---/s)?.[1] ?? "";

/** Every file inside the skill directories and the manual extras. */
function* filesUnder(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* filesUnder(full);
    else if (entry.isFile()) yield full;
  }
}

test("every profile entry points at a real skill directory", () => {
  const skills = realSkills();
  const broken: string[] = [];
  for (const profile of listProfiles()) {
    for (const skill of resolveProfile(profile)) {
      if (!skills.has(skill)) broken.push(`${profile}: ${skill}`);
    }
  }
  assert.deepEqual(broken, [], `profiles reference skills that do not exist:\n${broken.join("\n")}`);
});

test("the full profile covers the same skill catalog as the skills directory", () => {
  assert.deepEqual(resolveProfile("full").sort(), [...realSkills()].sort());
});

test("each skill's frontmatter name matches its directory", () => {
  const mismatches: string[] = [];
  for (const skill of realSkills()) {
    const name = frontmatterOf(skill).match(/^name:\s*(\S+)\s*$/m)?.[1];
    if (name !== skill) mismatches.push(`directory ${skill} declares name: ${name ?? "<none>"}`);
  }
  assert.deepEqual(mismatches, [], `frontmatter name must equal the directory name:\n${mismatches.join("\n")}`);
});

test("cross-skill references resolve relative to the skill, without project-local .agents paths", () => {
  const broken: string[] = [];
  const localPaths: string[] = [];
  for (const skill of realSkills()) {
    for (const file of filesUnder(join(SKILLS_DIR, skill))) {
      if (!file.endsWith(".md")) continue;
      const content = readFileSync(file, "utf8");
      // `../<skill>/SKILL.md` (or `../../tdd/SKILL.md` from a references/
      // subdirectory) must resolve from the file's own location.
      for (const m of content.matchAll(/(?:\.\.\/)+[a-z0-9-]+\/SKILL\.md/g)) {
        if (!existsSync(join(dirname(file), m[0]!))) broken.push(`${skill}: ${m[0]} (from ${file}) does not exist`);
      }
      // Skills must not assume the consuming project contains `.agents/`.
      if (/\.agents\/(skills|workflows)\b/.test(content)) {
        localPaths.push(`${skill}: ${file} references a project-local .agents path`);
      }
    }
  }
  assert.deepEqual(broken, [], `broken skill-relative references:\n${broken.join("\n")}`);
  assert.deepEqual(
    localPaths,
    [],
    `skills must reference other skills by name or relative to themselves, never via the consumer project's .agents tree:\n${localPaths.join("\n")}`,
  );
});

test("a skill declaring metadata.management local is never in skills-lock.json", () => {
  // A lock-managed skill is replaceable by `npx skills`; a local-managed one
  // is authoritative here. The two states must never coexist for one skill.
  const lock = JSON.parse(readFileSync(join(ROOT, "skills-lock.json"), "utf8"));
  const locked = new Set(Object.keys(lock.skills));
  const localManaged = [...realSkills()].filter((skill) =>
    // Anchored under metadata's two-space indent: must not match prose
    // mentions of the same key elsewhere in the frontmatter.
    /^ {2}management:\s*local$/m.test(frontmatterOf(skill)),
  );
  assert.ok(localManaged.length > 0, "at least one local-managed skill must be declared");
  const conflicts = localManaged.filter((skill) => locked.has(skill));
  assert.deepEqual(conflicts, [], `locally managed skills must not appear in skills-lock.json:\n${conflicts.join("\n")}`);
});

test("the bootstrap installer cannot replace locally managed skills", () => {
  const installer = readFileSync(join(ROOT, "update-upstream-skills.sh"), "utf8");
  const selected = [...installer.matchAll(/--skill\s+([a-z][a-z0-9-]*)/g)].map((m) => m[1]!);
  for (const skill of selected) {
    assert.doesNotMatch(frontmatterOf(skill), /^ {2}management:\s*local$/m, `${skill} is locally authoritative and must not be reinstalled`);
  }
});

test("the adopted skills grill-with-docs, research and to-spec carry provenance and stay out of the lock", () => {
  const lock = JSON.parse(readFileSync(join(ROOT, "skills-lock.json"), "utf8"));
  for (const skill of ["grill-with-docs", "research", "to-spec"]) {
    assert.ok(!(skill in lock.skills), `${skill} must not be upstream-lock-managed`);
    assert.ok(existsSync(join(SKILLS_DIR, skill, "LICENSE")), `${skill} must retain its upstream LICENSE`);
    const fm = frontmatterOf(skill);
    assert.match(fm, /^ {2}management:\s*local$/m);
    assert.match(fm, /^ {2}provenance:\s*adopted$/m);
    assert.match(fm, /^ {4}- repository:\s*https:\/\/github\.com\/mattpocock\/skills$/m);
    assert.match(fm, /^ {6}commit:\s*[0-9a-f]{40}$/m);
  }
});

test("the repository ships its own MIT licence", () => {
  assert.match(readFileSync(join(ROOT, "LICENSE"), "utf8"), /^MIT License\n/);
});

/**
 * AC-5: no catalog or template file refers to the Pi runtime this catalog was
 * copied from. Patterns stay narrow on purpose; a false positive is listed in
 * ALLOWED with the reason it stays, and an entry that no longer matches fails
 * the test so the list cannot rot.
 */
const PI_PATTERNS: RegExp[] = [
  /\bPi\b/, // the harness name, capitalised ("Pi `/feature`", "Pi JSONL")
  /pi-brain/i,
  /(^|[^\w.])\.pi\//, // the project-local `.pi/` directory
  /pi-package/,
  /pi-coding-agent/,
  /earendil-works/,
  /\bpi (install|list|remove)\b/,
];

const ALLOWED: Record<string, string> = {
  "extra/skills/ponytail-review/SKILL.md":
    "Provenance note: records that the upstream skill's mode-state commands belonged to an upstream extension for Pi, and that this adaptation drops them. It describes upstream, not a dependency.",
};

const SCANNED_ROOTS = [".agents", "extra", "profiles", "templates", "skills-lock.json", "update-upstream-skills.sh"];

test("no catalog or template file refers to the Pi runtime", () => {
  const files = SCANNED_ROOTS.flatMap((entry) => {
    const full = join(ROOT, entry);
    return statSync(full).isDirectory() ? [...filesUnder(full)] : [full];
  });
  assert.ok(files.length > 300, `expected the whole catalog to be scanned, got ${files.length} files`);

  const hits: string[] = [];
  const allowedHits = new Set<string>();
  for (const file of files) {
    const buffer = readFileSync(file);
    if (buffer.includes(0)) continue; // binary
    const rel = relative(ROOT, file);
    buffer
      .toString("utf8")
      .split("\n")
      .forEach((line, index) => {
        if (!PI_PATTERNS.some((pattern) => pattern.test(line))) return;
        if (rel in ALLOWED) allowedHits.add(rel);
        else hits.push(`${rel}:${index + 1}: ${line.trim().slice(0, 120)}`);
      });
  }
  assert.deepEqual(hits, [], `Pi runtime references found:\n${hits.join("\n")}`);
  assert.deepEqual(
    Object.keys(ALLOWED).filter((rel) => !allowedHits.has(rel)),
    [],
    "stale ALLOWED entries: the file no longer matches, remove the entry",
  );
});

const AGENTS_DIR = join(ROOT, "agents");

const frontmatter = (text: string): string => text.split(/^---$/m)[1] ?? "";

test("each role file has matching name, a description and valid preloaded skills", () => {
  const roles = readdirSync(AGENTS_DIR).filter((f) => f.endsWith(".md"));
  assert.ok(roles.length > 0, "agents/ has no role files");
  const skills = realSkills();
  for (const file of roles) {
    const fm = frontmatter(readFileSync(join(AGENTS_DIR, file), "utf8"));
    const stem = file.slice(0, -".md".length);
    assert.equal(fm.match(/^name:\s*(.+)$/m)?.[1]?.trim(), stem, `${file}: name must equal the file name`);
    assert.match(fm, /^description:\s*\S/m, `${file}: missing description`);
    assert.match(fm, /explicitly asks/, `${file}: description must keep delegation explicit-only`);
    const listed = [...(fm.split(/^skills:\s*$/m)[1]?.split(/^\S/m)[0] ?? "").matchAll(/^\s+-\s+(\S+)/gm)].map((m) => m[1]);
    assert.ok(listed.length > 0 && listed.length <= 32, `${file}: skills list must have 1-32 entries`);
    for (const name of listed) {
      assert.ok(skills.has(name), `${file}: unknown skill '${name}'`);
      const body = readFileSync(join(SKILLS_DIR, name, "SKILL.md"), "utf8");
      assert.doesNotMatch(frontmatter(body), /disable-model-invocation:\s*true/, `${file}: '${name}' cannot be preloaded`);
    }
  }
});

test("a preloaded skill never requires a skill its role does not list", () => {
  const roles = readdirSync(AGENTS_DIR).filter((f) => f.endsWith(".md"));
  const problems: string[] = [];
  for (const file of roles) {
    const fm = frontmatter(readFileSync(join(AGENTS_DIR, file), "utf8"));
    const listed = [...(fm.split(/^skills:\s*$/m)[1]?.split(/^\S/m)[0] ?? "").matchAll(/^\s+-\s+(\S+)/gm)].map((m) => m[1]);
    for (const name of listed) {
      const body = readFileSync(join(SKILLS_DIR, name, "SKILL.md"), "utf8");
      for (const m of body.matchAll(/Always read and apply the `([^`]+)` skill/g)) {
        if (!listed.includes(m[1])) problems.push(`${file}: '${name}' requires '${m[1]}', which the role does not list`);
      }
    }
  }
  assert.deepEqual(problems, [], `role skill sets contradict their skills:\n${problems.join("\n")}`);
});

test("the reviewer role cannot edit files", () => {
  const fm = frontmatter(readFileSync(join(AGENTS_DIR, "reviewer.md"), "utf8"));
  assert.match(fm, /^disallowedTools:.*\bEdit\b.*\bWrite\b/m);
});

test("the generated OpenCode agents match what the generator produces from agents/", async () => {
  const { outputs } = await import("../scripts/generate-opencode-agents.mjs");
  for (const [file, content] of outputs() as [string, string][]) {
    const path = join(ROOT, "opencode", "agents", file);
    assert.ok(existsSync(path), `opencode/agents/${file} is missing; run node scripts/generate-opencode-agents.mjs`);
    assert.equal(readFileSync(path, "utf8"), content, `opencode/agents/${file} is out of date; run node scripts/generate-opencode-agents.mjs`);
  }
  assert.equal(
    readdirSync(join(ROOT, "opencode", "agents")).length,
    readdirSync(AGENTS_DIR).filter((f) => f.endsWith(".md")).length,
    "opencode/agents has files without a source role",
  );
});

test("the README skill catalog matches what the generator produces", async () => {
  const { render } = await import("../scripts/generate-skills-catalog.mjs");
  assert.equal(
    readFileSync(join(ROOT, "README.md"), "utf8"),
    render(),
    "README.md skill catalog is out of date; run node scripts/generate-skills-catalog.mjs",
  );
});

test("the catalog generator reads plain multi-line and folded descriptions", async () => {
  const { parseFrontmatter } = await import("../scripts/generate-skills-catalog.mjs");
  const plain = "---\nname: x\ndescription:\n  First line\n  second line.\nlicense: MIT\n---\n";
  const folded = "---\nname: x\ndescription: >\n  First line\n  second line.\nlicense: MIT\n---\n";
  assert.equal(parseFrontmatter(plain).description, "First line second line.");
  assert.equal(parseFrontmatter(folded).description, "First line second line.");
});
