#!/usr/bin/env node
// Generates .claude-plugin/marketplace.json from packages.json.
// A package takes the skills its `profiles` name themselves (`@include` lines
// are not followed: they belong to the packages it depends on), plus `skills`,
// minus `exclude`. Every package has the version in package.json.
// Usage: node scripts/generate-marketplace.mjs [--check]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { REPO_ROOT, profileOwnSkills } from "./catalog.mjs";

const OUT = join(".claude-plugin", "marketplace.json");
const KEYS = ["description", "profiles", "skills", "exclude", "roles", "dependencies"];

const readJson = (root, file) => JSON.parse(readFileSync(join(root, file), "utf8"));

// [{ name, description, skills, roles, dependencies }], or an error naming the wrong entry.
export const readPackages = (root = REPO_ROOT) => {
  const defs = readJson(root, "packages.json");
  return Object.entries(defs).map(([name, def]) => {
    const wrong = (what) => {
      throw new Error(`packages.json: ${name}: ${what}`);
    };
    for (const key of Object.keys(def)) if (!KEYS.includes(key)) wrong(`unknown key '${key}'`);
    if (!def.description) wrong("missing description");
    const { profiles = [], skills = [], exclude = [], roles = [], dependencies = [] } = def;
    const all = [...new Set([...profiles.flatMap((p) => profileOwnSkills(p, root)), ...skills])];
    for (const s of exclude) if (!all.includes(s)) wrong(`excludes '${s}', which it does not have`);
    const kept = all.filter((s) => !exclude.includes(s)).sort();
    for (const s of kept) if (!existsSync(join(root, ".agents", "skills", s, "SKILL.md"))) wrong(`unknown skill '${s}'`);
    for (const r of roles) if (!existsSync(join(root, "roles", `${r}.md`))) wrong(`unknown role '${r}'`);
    for (const d of dependencies) if (!(d in defs) || d === name) wrong(`invalid dependency '${d}'`);
    return { name, description: def.description, skills: kept, roles, dependencies };
  });
};

export const render = (root = REPO_ROOT) => {
  const { version, description } = readJson(root, "package.json");
  const plugins = readPackages(root).map(({ name, description, skills, roles, dependencies }) => ({
    name,
    description,
    version,
    source: "./",
    strict: false,
    skills: skills.map((s) => `./.agents/skills/${s}`),
    ...(roles.length ? { agents: roles.map((r) => `./roles/${r}.md`) } : {}),
    ...(dependencies.length ? { dependencies } : {}),
  }));
  return `${JSON.stringify({ name: "claude-brains", description, owner: { name: "falconandrea" }, plugins }, null, 2)}\n`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const path = join(REPO_ROOT, OUT);
  if (process.argv.includes("--check")) {
    if (!existsSync(path) || readFileSync(path, "utf8") !== render()) {
      console.error(`${OUT} is out of date; run node scripts/generate-marketplace.mjs`);
      process.exit(1);
    }
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, render());
  }
}
