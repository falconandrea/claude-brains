// Reads the two list formats the catalog is built from, so no script or test
// carries its own parser:
//   - profiles/<name>.list: `# comment`, `@include <profile>`, `<skill>` per line;
//   - the `skills:` and `project-skills:` block lists in agents/<role>.md frontmatter.
// Every function takes an optional root (default: this repository) so tests can
// run it against a fixture checkout.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

export const frontmatterOf = (text) => text.split(/^---$/m)[1] ?? "";

// The entries of a `key:` block list (`  - value` lines) in a frontmatter string.
export const blockList = (fm, key) =>
  [...(fm.split(new RegExp(`^${key}:\\s*$`, "m"))[1]?.split(/^\S/m)[0] ?? "").matchAll(/^\s+-\s+(\S+)/gm)].map((m) => m[1]);

export const listProfiles = (root = REPO_ROOT) =>
  readdirSync(join(root, "profiles"))
    .filter((f) => f.endsWith(".list"))
    .map((f) => f.slice(0, -".list".length))
    .sort();

const readLines = (root, name) => {
  const path = join(root, "profiles", `${name}.list`);
  if (!existsSync(path)) throw new Error(`profile '${name}' not found (looked for ${path})`);
  return readFileSync(path, "utf8").split("\n").map((l) => l.trim()).filter((l) => l !== "" && !l.startsWith("#"));
};

// The skills a profile names itself, without following `@include`.
export const profileOwnSkills = (name, root = REPO_ROOT) =>
  readLines(root, name).filter((l) => !l.startsWith("@")).map((l) => l.replace(/\.md$/, ""));

// All skills of a profile, `@include` resolved; duplicates keep first-occurrence order.
// A repeated include is skipped, so include cycles end instead of looping.
export const resolveProfile = (name, root = REPO_ROOT) => {
  const skills = [];
  const seen = new Set();
  const visited = new Set();
  const visit = (profile) => {
    if (visited.has(profile)) return;
    visited.add(profile);
    for (const line of readLines(root, profile)) {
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
  visit(name);
  return skills;
};

// One entry per agents/<role>.md: stem, frontmatter, skill set and project skills.
export const readRoles = (root = REPO_ROOT) =>
  readdirSync(join(root, "agents"))
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((file) => {
      const text = readFileSync(join(root, "agents", file), "utf8");
      const fm = frontmatterOf(text);
      return {
        file,
        stem: file.slice(0, -".md".length),
        text,
        frontmatter: fm,
        skills: blockList(fm, "skills"),
        projectSkills: blockList(fm, "project-skills"),
      };
    });
