/**
 * Fixture tests for scripts/catalog.mjs, so the shared parser is checked on
 * its own and not only through the repository tests that use it.
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { REPO_ROOT, blockList, listProfiles, profileOwnSkills, readRoles, resolveProfile } from "../scripts/catalog.mjs";

const checkout = (profiles: Record<string, string>, roles: Record<string, string> = {}): string => {
  const root = mkdtempSync(join(tmpdir(), "catalog-"));
  mkdirSync(join(root, "profiles"));
  mkdirSync(join(root, "agents"));
  for (const [name, text] of Object.entries(profiles)) writeFileSync(join(root, "profiles", `${name}.list`), text);
  for (const [name, text] of Object.entries(roles)) writeFileSync(join(root, "agents", `${name}.md`), text);
  return root;
};

test("resolveProfile follows includes, skips comments and keeps first-occurrence order", () => {
  const root = checkout({
    base: "# base\nalpha\nbeta\n",
    top: "@include base\ngamma\nalpha\n\n# trailing\ndelta.md\n",
  });
  assert.deepEqual(resolveProfile("top", root), ["alpha", "beta", "gamma", "delta"]);
});

test("resolveProfile reports a missing profile and a missing include", () => {
  const root = checkout({ top: "@include nope\n" });
  assert.throws(() => resolveProfile("ghost", root), /profile 'ghost' not found/);
  assert.throws(() => resolveProfile("top", root), /profile 'nope' not found/);
});

test("resolveProfile ends on an include cycle", () => {
  const root = checkout({ a: "one\n@include b\n", b: "two\n@include a\n" });
  assert.deepEqual(resolveProfile("a", root), ["one", "two"]);
});

test("profileOwnSkills ignores includes and listProfiles is sorted", () => {
  const root = checkout({ b: "@include a\nx\n", a: "y\n" });
  assert.deepEqual(profileOwnSkills("b", root), ["x"]);
  assert.deepEqual(listProfiles(root), ["a", "b"]);
});

test("blockList reads the named block only and stops at the next key", () => {
  const fm = "\nname: r\nskills:\n  - one\n  - two\nproject-skills:\n  - three\ntools: x\n";
  assert.deepEqual(blockList(fm, "skills"), ["one", "two"]);
  assert.deepEqual(blockList(fm, "project-skills"), ["three"]);
  assert.deepEqual(blockList(fm, "missing"), []);
});

test("readRoles returns the skills and project skills of each role file", () => {
  const root = checkout(
    {},
    {
      b: "---\nname: b\nskills:\n  - s1\nproject-skills:\n  - p1\n---\nBody\n",
      a: "---\nname: a\ndescription: d\n---\nBody\n",
    },
  );
  const roles = readRoles(root).map((r: any) => [r.stem, r.skills, r.projectSkills]);
  assert.deepEqual(roles, [["a", [], []], ["b", ["s1"], ["p1"]]]);
});

// The installer is bash on purpose and keeps its own `role_skills` reader. It
// decides each role's skillOverrides, so it must agree with the shared module.
test("the installer's role_skills reads every role file the same way as the catalog module", () => {
  const script = join(REPO_ROOT, "install-global-skills.sh");
  const fn = execFileSync("sed", ["-n", "/^role_skills()/,/^}/p", script], { encoding: "utf8" });
  assert.match(fn, /^role_skills\(\)/, "role_skills() not found in install-global-skills.sh");
  for (const role of readRoles()) {
    const out = execFileSync("bash", ["-c", `${fn}\nrole_skills "$1"`, "bash", join(REPO_ROOT, "agents", role.file)], { encoding: "utf8" });
    assert.deepEqual(out.split("\n").filter(Boolean), role.skills, `${role.file}: installer and catalog module disagree`);
  }
});
