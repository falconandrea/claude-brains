import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const script = resolve(".agents/skills/update-skills/scripts/restore-lock.mjs");

test("restore-lock keeps the old lockfile and carries over only updated skills", () => {
  const dir = mkdtempSync(join(realpathSync(tmpdir()), "restore-lock-"));
  const entry = (s: string, h: string) => ({ source: s, sourceType: "github", skillPath: "p", computedHash: h });
  const before = { version: 1, skills: { a: entry("x/a", "old-a"), b: entry("x/b", "old-b") } };
  const after = {
    skills: {
      b: { computedHash: "", skillPath: "p", source: "x/b", sourceType: "github" },
      a: { commit: "abc", computedHash: "new-a", skillPath: "p", source: "x/a", sourceType: "github" },
    },
  };
  writeFileSync(join(dir, "before.json"), JSON.stringify(before, null, 2) + "\n");
  writeFileSync(join(dir, "skills-lock.json"), JSON.stringify(after, null, 2) + "\n");
  const r = spawnSync("node", [script, join(dir, "before.json"), "a"], { cwd: dir, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(readFileSync(join(dir, "skills-lock.json"), "utf8"));
  assert.deepEqual(Object.keys(out), ["version", "skills"]);
  assert.deepEqual(Object.keys(out.skills), ["a", "b"]);
  assert.equal(out.skills.a.computedHash, "new-a");
  assert.equal("commit" in out.skills.a, false);
  assert.deepEqual(out.skills.b, before.skills.b);
});
