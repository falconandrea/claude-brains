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
    assert.ok(existsSync(join(ROOT, ".agents", "skills", name)) || existsSync(join(ROOT, "extra", "skills", name)), `${name}: no such skill`);
    assert.match(entry.commit, /^[0-9a-f]{40}$/, `${name}: commit must be a full sha`);
    assert.ok(["exact", "frontmatter", "reviewed"].includes(entry.basis), `${name}: unknown basis`);
  }
});
