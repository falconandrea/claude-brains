/**
 * Pure parts of scripts/check-upstream.mjs plus the consistency of
 * skills-upstream.json. The network-facing parts are not run in tests.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

test("classify covers each state of a manually copied skill", async () => {
  const { classify } = await import("../scripts/check-upstream.mjs");
  assert.equal(classify({ path: null, pin: null, head: null, matchesPin: false }), "no-path");
  assert.equal(classify({ path: "p", pin: null, head: "b", matchesPin: false }), "no-base");
  assert.equal(classify({ path: "p", pin: "a", head: "a", matchesPin: false }), "up-to-date");
  assert.equal(classify({ path: "p", pin: "a", head: "b", matchesPin: true }), "auto-updatable");
  assert.equal(classify({ path: "p", pin: "a", head: "b", matchesPin: false }), "needs-merge");
  // base newer than the last change to the skill: upstream did not change it
  assert.equal(classify({ path: "p", pin: "a", head: "b", matchesPin: false, untouched: true }), "up-to-date");
  assert.equal(classify({ path: "p", pin: "a", head: "b", matchesPin: false, untouched: false }), "needs-merge");
});

test("classify reports unreachable instead of up-to-date when GitHub could not be queried", async () => {
  const { classify } = await import("../scripts/check-upstream.mjs");
  assert.equal(classify({ path: "p", pin: "a", head: null, matchesPin: false }), "unreachable");
  assert.equal(classify({ path: "p", pin: null, head: null, matchesPin: false }), "unreachable");
  assert.equal(classify({ path: "p", pin: "a", head: "b", matchesPin: false, untouched: null }), "unreachable");
});

test("check-upstream exits non-zero and says unreachable when gh fails", async () => {
  const { mkdtempSync, writeFileSync, chmodSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { spawnSync } = await import("node:child_process");
  const bin = mkdtempSync(join(tmpdir(), "fake-gh-"));
  writeFileSync(join(bin, "gh"), "#!/bin/sh\necho 'gh: not logged in' >&2\nexit 1\n");
  chmodSync(join(bin, "gh"), 0o755);
  const r = spawnSync(process.execPath, [join(ROOT, "scripts", "check-upstream.mjs"), "choreograph"], {
    encoding: "utf8",
    env: { ...process.env, PATH: `${bin}:${process.env.PATH}` },
  });
  assert.equal(r.status, 2);
  assert.match(r.stdout, /choreograph\s+unreachable/);
  assert.doesNotMatch(r.stdout, /up-to-date/);
});

test("check-upstream --apply stops on a dirty working tree before contacting GitHub", async () => {
  const { chmodSync, copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { execFileSync, spawnSync } = await import("node:child_process");
  // realpath: the script only runs when its path matches argv, and the macOS temp folder is a symlink
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "check-upstream-apply-")));
  try {
    // the script resolves its root from its own location, so a copy never touches this repository
    const repo = join(dir, "repo");
    const bin = join(dir, "bin");
    const ghCalled = join(dir, "gh-called");
    for (const d of [join(repo, "scripts"), join(repo, ".agents", "skills", "sample"), bin]) mkdirSync(d, { recursive: true });
    copyFileSync(join(ROOT, "scripts", "check-upstream.mjs"), join(repo, "scripts", "check-upstream.mjs"));
    writeFileSync(join(repo, "scripts", "generate-skills-catalog.mjs"), "");
    writeFileSync(join(repo, "skills-lock.json"), '{ "skills": {} }\n');
    writeFileSync(join(repo, "THIRD_PARTY_NOTICES.md"), "| `sample` | https://github.com/o/r (`skills/sample`) | MIT | X | verified |\n");
    writeFileSync(join(repo, ".agents", "skills", "sample", "SKILL.md"), "---\nname: sample\n---\n\nBody\n");
    writeFileSync(join(bin, "gh"), `#!/bin/sh\n: > "${ghCalled}"\nexit 1\n`);
    chmodSync(join(bin, "gh"), 0o755);

    const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8" });
    git("init", "-q");
    git("add", "-A");
    git("-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "commit", "-q", "--no-verify", "-m", "fixture");
    const apply = () =>
      spawnSync(process.execPath, [join(repo, "scripts", "check-upstream.mjs"), "--apply"], {
        encoding: "utf8",
        env: { ...process.env, PATH: `${bin}:${process.env.PATH}` },
      });

    writeFileSync(join(repo, "uncommitted.txt"), "work in progress\n");
    const dirty = apply();
    assert.equal(dirty.status, 1, "--apply must stop when the working tree has uncommitted changes");
    assert.match(dirty.stderr, /Working tree is not clean/);
    assert.equal(existsSync(ghCalled), false, "--apply must stop before it queries GitHub");
    assert.equal(git("status", "--porcelain").trim(), "?? uncommitted.txt");

    // control: the same repository gets past the guard once it is clean
    rmSync(join(repo, "uncommitted.txt"));
    const clean = apply();
    assert.equal(clean.status, 2);
    assert.doesNotMatch(clean.stderr, /Working tree is not clean/);
    assert.equal(existsSync(ghCalled), true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("parseNotices reads repository and path, and drops wildcard paths", async () => {
  const { parseNotices } = await import("../scripts/check-upstream.mjs");
  const rows = parseNotices(
    [
      "| `a` | https://github.com/o/r (`skills/a`) | MIT | X | verified |",
      "| `b` | https://github.com/o/r (`skills/*/b`) | MIT | X | verified |",
      "| `c` | https://github.com/o/c | MIT | X | verified |",
    ].join("\n"),
  );
  assert.deepEqual(rows, [
    { name: "a", repo: "o/r", path: "skills/a" },
    { name: "b", repo: "o/r", path: null },
    { name: "c", repo: "o/c", path: null },
  ]);
});

test("bodyOf strips the frontmatter and frontmatterCommit reads a full sha", async () => {
  const { bodyOf, frontmatterCommit } = await import("../scripts/check-upstream.mjs");
  assert.equal(bodyOf("---\nname: x\n---\n\nBody\n"), "Body");
  const sha = "a".repeat(40);
  assert.equal(frontmatterCommit(`---\nmetadata:\n  origins:\n    - commit: ${sha}\n---\n`), null);
  assert.equal(frontmatterCommit(`---\nmetadata:\n  origins:\n    - repository: r\n      commit: ${sha}\n---\n`), sha);
});

test("every entry of skills-upstream.json names a skill and a full commit sha", () => {
  const pins = JSON.parse(readFileSync(join(ROOT, "skills-upstream.json"), "utf8")).skills as Record<string, { commit: string; basis: string }>;
  for (const [name, entry] of Object.entries(pins)) {
    assert.ok(existsSync(join(ROOT, ".agents", "skills", name)), `${name}: no such skill`);
    assert.match(entry.commit, /^[0-9a-f]{40}$/, `${name}: commit must be a full sha`);
    assert.ok(["exact", "frontmatter", "reviewed"].includes(entry.basis), `${name}: unknown basis`);
  }
});
