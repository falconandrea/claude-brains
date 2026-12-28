/** The plugin packages: complete, without overlaps, and in step with the generated marketplace. */
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { REPO_ROOT, profileOwnSkills, readRoles } from "../scripts/catalog.mjs";
import { readPackages, render } from "../scripts/generate-marketplace.mjs";

interface Package {
  name: string;
  skills: string[];
  roles: string[];
  dependencies: string[];
}
const packages = readPackages() as Package[];
const byName = new Map(packages.map((p) => [p.name, p]));

/** The package and everything it depends on, directly or not. */
const closure = (name: string, seen = new Set<string>()): Set<string> => {
  if (!seen.has(name)) {
    seen.add(name);
    for (const dep of byName.get(name)!.dependencies) closure(dep, seen);
  }
  return seen;
};

test("the marketplace file matches what the generator produces from packages.json", () => {
  assert.equal(
    readFileSync(join(REPO_ROOT, ".claude-plugin", "marketplace.json"), "utf8"),
    render(),
    ".claude-plugin/marketplace.json is out of date; run node scripts/generate-marketplace.mjs",
  );
});

test("the published marketplace file has the skills, roles and dependencies packages.json defines", () => {
  // Reads both files directly: comparing with the generator would hide its mistakes.
  const readJson = (...path: string[]) => JSON.parse(readFileSync(join(REPO_ROOT, ...path), "utf8"));
  type Definition = Partial<Record<"profiles" | "skills" | "exclude" | "roles" | "dependencies", string[]>>;
  const defined = readJson("packages.json") as Record<string, Definition>;
  const { plugins } = readJson(".claude-plugin", "marketplace.json") as {
    plugins: { name: string; source: string; strict: boolean; skills: string[]; agents?: string[]; dependencies?: string[] }[];
  };
  assert.deepEqual(plugins.map((p) => p.name).sort(), Object.keys(defined).sort());
  for (const plugin of plugins) {
    const { profiles = [], skills = [], exclude = [], roles = [], dependencies = [] } = defined[plugin.name]!;
    const expected = new Set([...profiles.flatMap((p) => profileOwnSkills(p)), ...skills]);
    for (const skill of exclude) expected.delete(skill);
    assert.deepEqual([...plugin.skills].sort(), [...expected].map((s) => `./.agents/skills/${s}`).sort(), `${plugin.name}: skills`);
    assert.deepEqual([...(plugin.agents ?? [])].sort(), roles.map((r) => `./roles/${r}.md`).sort(), `${plugin.name}: roles`);
    assert.deepEqual([...(plugin.dependencies ?? [])].sort(), [...dependencies].sort(), `${plugin.name}: dependencies`);
    assert.equal(plugin.strict, false, `${plugin.name}: strict`);
    assert.equal(plugin.source, "./", `${plugin.name}: source`);
    for (const skill of plugin.skills) assert.ok(existsSync(join(REPO_ROOT, skill, "SKILL.md")), `${plugin.name}: ${skill} is missing`);
    for (const role of plugin.agents ?? []) assert.ok(existsSync(join(REPO_ROOT, role)), `${plugin.name}: ${role} is missing`);
  }
});

test("every catalog skill is in exactly one package", () => {
  const catalog = readdirSync(join(REPO_ROOT, ".agents", "skills")).filter((s) => existsSync(join(REPO_ROOT, ".agents", "skills", s, "SKILL.md")));
  assert.deepEqual(packages.flatMap((p) => p.skills).sort(), catalog.sort());
});

test("every role is in exactly one package and finds its skills there or in the dependencies", () => {
  const roles = readRoles();
  assert.deepEqual(packages.flatMap((p) => p.roles).sort(), roles.map((r) => r.stem).sort());
  for (const pkg of packages) {
    const reachable = new Set([...closure(pkg.name)].flatMap((n) => byName.get(n)!.skills));
    for (const role of pkg.roles) {
      const missing = roles.find((r) => r.stem === role)!.skills.filter((s) => !reachable.has(s));
      assert.deepEqual(missing, [], `${pkg.name}: role ${role} cannot reach these skills`);
    }
  }
});

test("the optional package holds the skills the installer leaves out, and nothing depends on it", () => {
  assert.deepEqual(byName.get("optional")!.skills, profileOwnSkills("optional").sort());
  assert.deepEqual(packages.filter((p) => p.dependencies.includes("optional")), []);
});

test("the root has no agents/ folder: Claude Code would load it into every package", () => {
  assert.equal(existsSync(join(REPO_ROOT, "agents")), false);
});

test("a wrong entry in packages.json is reported by name", () => {
  const root = mkdtempSync(join(tmpdir(), "packages-"));
  mkdirSync(join(root, "profiles"));
  mkdirSync(join(root, ".agents", "skills", "alpha"), { recursive: true });
  writeFileSync(join(root, ".agents", "skills", "alpha", "SKILL.md"), "---\nname: alpha\n---\n");
  writeFileSync(join(root, "profiles", "base.list"), "alpha\n");
  const check = (def: object, expected: RegExp) => {
    writeFileSync(join(root, "packages.json"), JSON.stringify({ one: { description: "d", profiles: ["base"], ...def } }));
    assert.throws(() => readPackages(root), expected);
  };
  check({ skills: ["ghost"] }, /one: unknown skill 'ghost'/);
  check({ exclude: ["ghost"] }, /one: excludes 'ghost'/);
  check({ roles: ["ghost"] }, /one: unknown role 'ghost'/);
  check({ dependencies: ["ghost"] }, /one: invalid dependency 'ghost'/);
  check({ profile: ["base"] }, /one: unknown key 'profile'/);
});
