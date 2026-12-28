import { test } from "node:test";
import assert from "node:assert/strict";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir as osTmpdir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";

// macOS keeps the temp dir behind a /var -> /private/var symlink; fixtures use
// the resolved path so recorded and observed sources compare equal.
const tmpdir = (): string => realpathSync(osTmpdir());
import { fileURLToPath } from "node:url";
import { profileOwnSkills } from "../scripts/catalog.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REAL_SCRIPT = join(ROOT, "install-global-skills.sh");

// Fixtures never read the developer's real environment: HOME points at the
// fixture and XDG_CONFIG_HOME is dropped; every call also passes --home.
const cleanEnv = (home: string, extra: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv => {
  const env: NodeJS.ProcessEnv = { ...process.env, HOME: home, ...extra };
  delete env.XDG_CONFIG_HOME;
  return env;
};

interface Checkout {
  root: string;
  script: string;
}

/** A throw-away checkout: the real script next to a tiny catalog and profile. */
const makeCheckout = (skills: string[] = ["alpha", "beta"]): Checkout => {
  const root = mkdtempSync(join(tmpdir(), "claude-brains-checkout-"));
  const script = join(root, "install-global-skills.sh");
  copyFileSync(REAL_SCRIPT, script);
  chmodSync(script, 0o755);
  for (const name of skills) addSkill(root, name);
  mkdirSync(join(root, "profiles"));
  writeFileSync(join(root, "profiles", "all.list"), `# fixture\n${skills.join("\n")}\n`);
  return { root, script };
};

const addSkill = (root: string, name: string): void => {
  const dir = join(root, ".agents", "skills", name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "SKILL.md"), `---\nname: ${name}\ndescription: fixture\n---\nBody\n`);
};

const fixtureHome = (): string => mkdtempSync(join(tmpdir(), "claude-brains-home-"));

const run = (
  checkout: Checkout,
  home: string,
  args: string[] = [],
  env: NodeJS.ProcessEnv = cleanEnv(home),
) =>
  spawnSync("/bin/bash", [checkout.script, ...args, "--home", home], { encoding: "utf8", env });

const links = (dir: string): string[] =>
  existsSync(dir) ? readdirSync(dir).filter((n) => lstatSync(join(dir, n)).isSymbolicLink()).sort() : [];

const claudeSkills = (home: string) => join(home, ".claude", "skills");
const agentsSkills = (home: string) => join(home, ".agents", "skills");
const manifestPath = (home: string) => join(home, ".claude-brains", "manifest");

const withFixture = (
  fn: (checkout: Checkout, home: string) => void,
  skills?: string[],
): void => {
  const checkout = makeCheckout(skills);
  const home = fixtureHome();
  try {
    fn(checkout, home);
  } finally {
    rmSync(checkout.root, { recursive: true, force: true });
    rmSync(home, { recursive: true, force: true });
  }
};

test("preview is the default, reports the plan and writes nothing", () => {
  withFixture((checkout, home) => {
    const result = run(checkout, home);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Mode: preview \(read-only\)/);
    assert.match(result.stdout, /LINK: Claude Code skill alpha/);
    assert.match(result.stdout, /Summary: 2 resources to install; 0 conflicts/);
    assert.deepEqual(readdirSync(home), [], "preview must not create anything in the home");
  });
});

test("apply links every skill into ~/.claude/skills only and ends COMPLETE", () => {
  withFixture((checkout, home) => {
    const result = run(checkout, home, ["--apply"]);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /RESULT: COMPLETE/);
    assert.deepEqual(links(claudeSkills(home)), ["alpha", "beta"]);
    assert.equal(readlinkSync(join(claudeSkills(home), "alpha")), join(checkout.root, ".agents", "skills", "alpha"));
    assert.equal(existsSync(join(home, ".agents")), false, "Codex/OpenCode target is off by default");
    assert.equal(
      readFileSync(manifestPath(home), "utf8"),
      [
        `.claude/skills/alpha\t${join(checkout.root, ".agents", "skills", "alpha")}`,
        `.claude/skills/beta\t${join(checkout.root, ".agents", "skills", "beta")}`,
        "",
      ].join("\n"),
    );
  });
});

test("--with-agents-skills also links into ~/.agents/skills; rollback removes both", () => {
  withFixture((checkout, home) => {
    const preview = run(checkout, home, ["--with-agents-skills"]);
    assert.match(preview.stdout, /LINK: Codex\/OpenCode skill alpha/);
    assert.equal(existsSync(join(home, ".agents")), false);
    const apply = run(checkout, home, ["--apply", "--with-agents-skills"]);
    assert.equal(apply.status, 0, apply.stdout + apply.stderr);
    assert.deepEqual(links(claudeSkills(home)), ["alpha", "beta"]);
    assert.deepEqual(links(agentsSkills(home)), ["alpha", "beta"]);
    // Rollback needs no flag: the manifest records every managed link.
    const rollback = run(checkout, home, ["--rollback"]);
    assert.equal(rollback.status, 0, rollback.stderr);
    assert.match(rollback.stdout, /Rollback complete: 4 removed; 0 preserved/);
    assert.deepEqual(readdirSync(home), [], "empty managed directories are cleaned up");
  });
});

test("conflicts are preserved, never overwritten, and the verdict is INCOMPLETE", () => {
  withFixture((checkout, home) => {
    const userSkill = join(claudeSkills(home), "alpha");
    mkdirSync(userSkill, { recursive: true });
    writeFileSync(join(userSkill, "SKILL.md"), "personal skill stays intact\n");
    const preview = run(checkout, home);
    assert.match(preview.stdout, /CONFLICT \(preserved\): Claude Code skill alpha/);
    const result = run(checkout, home, ["--apply"]);
    assert.notEqual(result.status, 0);
    assert.match(result.stdout, /CONFLICT \(preserved\): Claude Code skill alpha/);
    assert.match(result.stdout, /RESULT: INCOMPLETE/);
    assert.doesNotMatch(result.stdout, /RESULT: COMPLETE/);
    assert.equal(readFileSync(join(userSkill, "SKILL.md"), "utf8"), "personal skill stays intact\n");
    assert.ok(lstatSync(join(claudeSkills(home), "beta")).isSymbolicLink(), "non-conflicting skills still link");
  });
});

test("apply is idempotent and leaves unrelated personal content in place", () => {
  withFixture((checkout, home) => {
    const personal = join(claudeSkills(home), "my-private-skill");
    mkdirSync(personal, { recursive: true });
    writeFileSync(join(personal, "SKILL.md"), "personal content\n");
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    const manifestBefore = readFileSync(manifestPath(home), "utf8");
    const second = run(checkout, home, ["--apply"]);
    assert.equal(second.status, 0, second.stderr);
    assert.match(second.stdout, /ALREADY LINKED: Claude Code skill alpha/);
    assert.match(second.stdout, /RESULT: COMPLETE/);
    assert.equal(readFileSync(manifestPath(home), "utf8"), manifestBefore);
    assert.deepEqual(links(claudeSkills(home)), ["alpha", "beta"]);
    assert.equal(readFileSync(join(personal, "SKILL.md"), "utf8"), "personal content\n");
  });
});

test("doctor is clean after apply and flags a changed or foreign link", () => {
  withFixture((checkout, home) => {
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    const clean = run(checkout, home, ["--doctor"]);
    assert.equal(clean.status, 0, clean.stdout);
    assert.match(clean.stdout, /Result: no structural issues found\./);

    const alpha = join(claudeSkills(home), "alpha");
    unlinkSync(alpha);
    mkdirSync(alpha);
    writeFileSync(join(alpha, "SKILL.md"), "replacement\n");
    const changed = run(checkout, home, ["--doctor"]);
    assert.notEqual(changed.status, 0);
    assert.match(changed.stdout, /DUPLICATE: Claude Code 'alpha' exists as user content/);
    assert.match(changed.stdout, /installer link missing or changed: \.claude\/skills\/alpha/);
  });
});

test("doctor reports a link that points to another location for a catalog name", () => {
  withFixture((checkout, home) => {
    const elsewhere = join(home, "elsewhere", "alpha");
    mkdirSync(elsewhere, { recursive: true });
    writeFileSync(join(elsewhere, "SKILL.md"), "other\n");
    mkdirSync(claudeSkills(home), { recursive: true });
    symlinkSync(elsewhere, join(claudeSkills(home), "alpha"));
    const result = run(checkout, home, ["--doctor"]);
    assert.notEqual(result.status, 0);
    assert.match(result.stdout, /DUPLICATE: Claude Code 'alpha' differs from catalog/);
  });
});

test("doctor reports a broken link and an invalid catalog entry", () => {
  withFixture((checkout, home) => {
    mkdirSync(claudeSkills(home), { recursive: true });
    symlinkSync(join(home, "gone"), join(claudeSkills(home), "dangling"));
    writeFileSync(join(checkout.root, ".agents", "skills", "beta", "SKILL.md"), "---\nname: other\n---\n");
    const result = run(checkout, home, ["--doctor"]);
    assert.notEqual(result.status, 0);
    assert.match(result.stdout, /FAIL: broken Claude Code skill link: dangling/);
    assert.match(result.stdout, /FAIL: beta declares 'other'/);
  });
});

test("doctor flags a profile that names a missing skill", () => {
  withFixture((checkout, home) => {
    writeFileSync(join(checkout.root, "profiles", "extra.list"), "@include all\n@include nope\nghost\n");
    const result = run(checkout, home, ["--doctor"]);
    assert.notEqual(result.status, 0);
    assert.match(result.stdout, /FAIL: missing profile include 'nope'/);
    assert.match(result.stdout, /FAIL: profile skill 'ghost' is absent/);
  });
});

test("rollback removes only unchanged installer links and preserves changed paths", () => {
  withFixture((checkout, home) => {
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    const changed = join(claudeSkills(home), "alpha");
    unlinkSync(changed);
    mkdirSync(changed);
    writeFileSync(join(changed, "SKILL.md"), "user replacement\n");
    const result = run(checkout, home, ["--rollback"]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /PRESERVED \(changed since install\): \.claude\/skills\/alpha/);
    assert.match(result.stdout, /REMOVED: \.claude\/skills\/beta/);
    assert.equal(readFileSync(join(changed, "SKILL.md"), "utf8"), "user replacement\n");
    assert.equal(existsSync(manifestPath(home)), false);
  });
});

test("rollback never removes a link that was not recorded, even one into this checkout", () => {
  withFixture((checkout, home) => {
    mkdirSync(claudeSkills(home), { recursive: true });
    symlinkSync(join(checkout.root, ".agents", "skills", "alpha"), join(claudeSkills(home), "alpha"));
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    assert.doesNotMatch(readFileSync(manifestPath(home), "utf8"), /alpha/);
    const result = run(checkout, home, ["--rollback"]);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(links(claudeSkills(home)), ["alpha"], "the unrecorded link survives");
  });
});

test("repeat rollback is a safe no-op", () => {
  withFixture((checkout, home) => {
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    assert.equal(run(checkout, home, ["--rollback"]).status, 0);
    const again = run(checkout, home, ["--rollback"]);
    assert.equal(again.status, 0, again.stderr);
    assert.match(again.stdout, /No installer manifest/);
  });
});

test("failed manifest mv rolls back every created link and leaves rollback a no-op", () => {
  withFixture((checkout, home) => {
    const bin = join(home, "fault-bin");
    mkdirSync(bin);
    writeFileSync(join(bin, "mv"), "#!/bin/sh\nexit 73\n");
    chmodSync(join(bin, "mv"), 0o755);
    const env = cleanEnv(home, { PATH: `${bin}:${process.env.PATH ?? ""}` });
    const failed = run(checkout, home, ["--apply"], env);
    assert.notEqual(failed.status, 0);
    assert.deepEqual(links(claudeSkills(home)), [], `${failed.stdout}\n${failed.stderr}`);
    assert.equal(existsSync(manifestPath(home)), false);
    assert.equal(readdirSync(join(home, ".claude-brains")).length, 0, "no temporary files remain");
    const rollback = run(checkout, home, ["--rollback"]);
    assert.equal(rollback.status, 0, rollback.stderr);
    assert.match(rollback.stdout, /No installer manifest/);
  });
});

test("symlinked parents are refused before anything is written or removed", () => {
  withFixture((checkout, home) => {
    const external = join(home, "external");
    mkdirSync(external);
    symlinkSync(external, join(home, ".claude"));
    const apply = run(checkout, home, ["--apply"]);
    assert.notEqual(apply.status, 0);
    assert.match(apply.stderr, /refusing to write through symlinked directory/);
    assert.deepEqual(readdirSync(external), []);

    // Rollback refuses too, and leaves the external link and manifest alone.
    mkdirSync(join(external, "skills"));
    const source = join(checkout.root, ".agents", "skills", "alpha");
    symlinkSync(source, join(external, "skills", "alpha"));
    mkdirSync(dirname(manifestPath(home)), { recursive: true });
    writeFileSync(manifestPath(home), `.claude/skills/alpha\t${source}\n`);
    const rollback = run(checkout, home, ["--rollback"]);
    assert.notEqual(rollback.status, 0);
    assert.match(rollback.stderr, /refusing to write through symlinked directory/);
    assert.ok(lstatSync(join(external, "skills", "alpha")).isSymbolicLink());
    assert.ok(existsSync(manifestPath(home)));
  });
});

test("an invalid manifest is rejected before rollback removes any listed link", () => {
  withFixture((checkout, home) => {
    mkdirSync(claudeSkills(home), { recursive: true });
    const source = join(checkout.root, ".agents", "skills", "alpha");
    const link = join(claudeSkills(home), "alpha");
    symlinkSync(source, link);
    mkdirSync(dirname(manifestPath(home)), { recursive: true });
    const contents = `.claude/skills/alpha\t${source}\n../../outside\t${source}\n`;
    writeFileSync(manifestPath(home), contents);
    const result = run(checkout, home, ["--rollback"]);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /invalid manifest path/);
    assert.ok(lstatSync(link).isSymbolicLink());
    assert.equal(readFileSync(manifestPath(home), "utf8"), contents);
  });
});

test("doctor counts an invalid manifest and fails", () => {
  withFixture((checkout, home) => {
    mkdirSync(dirname(manifestPath(home)), { recursive: true });
    writeFileSync(manifestPath(home), "not/a/managed/path\tsomewhere\n");
    const result = run(checkout, home, ["--doctor"]);
    assert.notEqual(result.status, 0);
    assert.match(result.stdout, /installer manifest is invalid/);
  });
});

test("a moved checkout is detected and left unmutated", () => {
  withFixture((checkout, home) => {
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    const moved = makeCheckout();
    try {
      const before = readFileSync(manifestPath(home), "utf8");
      for (const mode of ["--apply", "--rollback"]) {
        const result = run(moved, home, [mode]);
        assert.notEqual(result.status, 0, mode);
        assert.match(result.stderr, /CHECKOUT RELOCATED/, mode);
      }
      assert.equal(readFileSync(manifestPath(home), "utf8"), before);
      assert.deepEqual(links(claudeSkills(home)), ["alpha", "beta"]);
      const doctor = run(moved, home, ["--doctor"]);
      assert.notEqual(doctor.status, 0);
      assert.match(doctor.stdout, /CHECKOUT RELOCATED/);
    } finally {
      rmSync(moved.root, { recursive: true, force: true });
    }
  });
});

test("an obsolete managed source gives INCOMPLETE without pruning, and doctor reports it", () => {
  withFixture((checkout, home) => {
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    rmSync(join(checkout.root, ".agents", "skills", "beta"), { recursive: true });
    const result = run(checkout, home, ["--apply"]);
    assert.notEqual(result.status, 0);
    assert.match(result.stdout, /OBSOLETE \(kept; see --doctor for manual removal\): \.claude\/skills\/beta/);
    assert.match(result.stdout, /RESULT: INCOMPLETE/);
    assert.ok(lstatSync(join(claudeSkills(home), "beta")).isSymbolicLink(), "obsolete link is never pruned");
    const doctor = run(checkout, home, ["--doctor"]);
    assert.notEqual(doctor.status, 0);
    assert.match(doctor.stdout, /OBSOLETE: managed source is missing/);
  });
});

test("an obsolete entry whose link was removed by hand is pruned from the manifest", () => {
  withFixture((checkout, home) => {
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    rmSync(join(checkout.root, ".agents", "skills", "beta"), { recursive: true });
    writeFileSync(join(checkout.root, "profiles", "all.list"), "# fixture\nalpha\n");
    unlinkSync(join(claudeSkills(home), "beta"));
    const doctorBefore = run(checkout, home, ["--doctor"]);
    assert.equal(doctorBefore.status, 0, doctorBefore.stdout);
    assert.match(doctorBefore.stdout, /STALE: manifest entry will be pruned on next --apply .*: \.claude\/skills\/beta/);
    const result = run(checkout, home, ["--apply"]);
    assert.equal(result.status, 0, result.stdout);
    assert.match(result.stdout, /PRUNED \(no longer managed\): \.claude\/skills\/beta/);
    assert.match(result.stdout, /RESULT: COMPLETE/);
    const manifest = readFileSync(manifestPath(home), "utf8");
    assert.doesNotMatch(manifest, /skills\/beta/);
    assert.match(manifest, /\.claude\/skills\/alpha/);
    const doctor = run(checkout, home, ["--doctor"]);
    assert.equal(doctor.status, 0, doctor.stdout);
    assert.doesNotMatch(doctor.stdout, /STALE|OBSOLETE|beta/);
  });
});

test("an obsolete entry whose path now holds the user's own skill is pruned and the path is untouched", () => {
  withFixture((checkout, home) => {
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    rmSync(join(checkout.root, ".agents", "skills", "beta"), { recursive: true });
    writeFileSync(join(checkout.root, "profiles", "all.list"), "# fixture\nalpha\n");
    const betaPath = join(claudeSkills(home), "beta");
    unlinkSync(betaPath);
    mkdirSync(betaPath);
    writeFileSync(join(betaPath, "SKILL.md"), "---\nname: beta\n---\nmine\n");
    const result = run(checkout, home, ["--apply"]);
    assert.equal(result.status, 0, result.stdout);
    assert.match(result.stdout, /PRUNED \(no longer managed\): \.claude\/skills\/beta/);
    assert.doesNotMatch(result.stdout, /OBSOLETE/);
    assert.match(result.stdout, /RESULT: COMPLETE/);
    assert.doesNotMatch(readFileSync(manifestPath(home), "utf8"), /skills\/beta/);
    assert.ok(lstatSync(betaPath).isDirectory() && !lstatSync(betaPath).isSymbolicLink());
    assert.equal(readFileSync(join(betaPath, "SKILL.md"), "utf8"), "---\nname: beta\n---\nmine\n");
    const doctor = run(checkout, home, ["--doctor"]);
    assert.equal(doctor.status, 0, doctor.stdout);
  });
});

test("an obsolete entry whose link dangles at the recorded source is still kept", () => {
  withFixture((checkout, home) => {
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    rmSync(join(checkout.root, ".agents", "skills", "beta"), { recursive: true });
    const result = run(checkout, home, ["--apply"]);
    assert.match(result.stdout, /OBSOLETE \(kept/);
    assert.doesNotMatch(result.stdout, /PRUNED/);
    assert.match(readFileSync(manifestPath(home), "utf8"), /\.claude\/skills\/beta/);
  });
});

test("a catalogued link removed by hand is recorded once after --apply and rollback does not preserve it", () => {
  withFixture((checkout, home) => {
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    unlinkSync(join(claudeSkills(home), "beta"));
    const result = run(checkout, home, ["--apply"]);
    assert.equal(result.status, 0, result.stdout);
    assert.match(result.stdout, /LINKED: .*skill beta/);
    const entries = readFileSync(manifestPath(home), "utf8").split("\n").filter((l) => l.startsWith(".claude/skills/beta\t"));
    assert.equal(entries.length, 1, "each rel appears once in the manifest");
    const rollback = run(checkout, home, ["--rollback"]);
    assert.equal(rollback.status, 0, rollback.stdout);
    assert.doesNotMatch(rollback.stdout, /PRESERVED/);
    assert.deepEqual(links(claudeSkills(home)), []);
  });
});

test("cutover model: links and a manifest left by another installer are neither overwritten nor removed", () => {
  withFixture((checkout, home) => {
    // State after the old installer: same skill names, links into another
    // checkout, and the old manifest in its own location.
    const oldCheckout = join(home, "old-checkout", ".agents", "skills");
    for (const name of ["alpha", "beta"]) {
      mkdirSync(join(oldCheckout, name), { recursive: true });
      writeFileSync(join(oldCheckout, name, "SKILL.md"), `---\nname: ${name}\n---\n`);
    }
    mkdirSync(claudeSkills(home), { recursive: true });
    mkdirSync(agentsSkills(home), { recursive: true });
    const oldManifest = join(home, ".agents", ".legacy-manifest");
    let oldEntries = "";
    for (const name of ["alpha", "beta"]) {
      symlinkSync(join(oldCheckout, name), join(claudeSkills(home), name));
      symlinkSync(join(oldCheckout, name), join(agentsSkills(home), name));
      oldEntries += `.claude/skills/${name}\t${join(oldCheckout, name)}\n.agents/skills/${name}\t${join(oldCheckout, name)}\n`;
    }
    writeFileSync(oldManifest, oldEntries);

    const preview = run(checkout, home, ["--with-agents-skills"]);
    assert.match(preview.stdout, /CONFLICT \(preserved\): Claude Code skill alpha/);
    const apply = run(checkout, home, ["--apply", "--with-agents-skills"]);
    assert.notEqual(apply.status, 0);
    assert.match(apply.stdout, /RESULT: INCOMPLETE/);
    const doctor = run(checkout, home, ["--doctor", "--with-agents-skills"]);
    assert.notEqual(doctor.status, 0);
    assert.match(doctor.stdout, /DUPLICATE: Claude Code 'alpha' differs from catalog/);
    const rollback = run(checkout, home, ["--rollback"]);
    assert.equal(rollback.status, 0, rollback.stderr);

    for (const name of ["alpha", "beta"]) {
      assert.equal(readlinkSync(join(claudeSkills(home), name)), join(oldCheckout, name));
      assert.equal(readlinkSync(join(agentsSkills(home), name)), join(oldCheckout, name));
    }
    assert.equal(readFileSync(oldManifest, "utf8"), oldEntries);
  });
});

test("missing home reports the validation error", () => {
  const checkout = makeCheckout();
  try {
    const home = join(tmpdir(), "claude-brains-no-such-home");
    const result = run(checkout, home, ["--apply"]);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /home directory does not exist/);
  } finally {
    rmSync(checkout.root, { recursive: true, force: true });
  }
});

test("unknown options fail with the usage text", () => {
  withFixture((checkout, home) => {
    const result = run(checkout, home, ["--bogus"]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /Unknown option: --bogus/);
    assert.match(result.stderr, /Usage: /);
  });
});

test("the real catalog installs completely into a fixture home, passes doctor and rolls back", () => {
  const home = fixtureHome();
  const real: Checkout = { root: ROOT, script: REAL_SCRIPT };
  try {
    const optional = profileOwnSkills("optional");
    assert.ok(optional.length > 0);
    const catalog = readdirSync(join(ROOT, ".agents", "skills")).filter((name) => !optional.includes(name)).sort();
    const roles = readdirSync(join(ROOT, "roles")).filter((f) => f.endsWith(".md")).sort();
    assert.ok(catalog.length > 0);
    const apply = run(real, home, ["--apply"]);
    assert.equal(apply.status, 0, apply.stdout + apply.stderr);
    assert.match(apply.stdout, /RESULT: COMPLETE/);
    assert.deepEqual(links(claudeSkills(home)), catalog);
    assert.deepEqual(links(join(home, ".claude", "agents")), roles);
    const doctor = run(real, home, ["--doctor"]);
    assert.equal(doctor.status, 0, doctor.stdout);
    const rollback = run(real, home, ["--rollback"]);
    assert.equal(rollback.status, 0, rollback.stderr);
    assert.match(rollback.stdout, new RegExp(`Rollback complete: ${catalog.length + roles.length} removed; 0 preserved`));
    assert.deepEqual(readdirSync(home), []);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

const addRole = (root: string, name: string, skills: string[]): void => {
  mkdirSync(join(root, "roles"), { recursive: true });
  writeFileSync(
    join(root, "roles", `${name}.md`),
    `---\nname: ${name}\ndescription: fixture\nskills:\n${skills.map((s) => `  - ${s}`).join("\n")}\n---\nBody\n`,
  );
};
const claudeAgents = (home: string) => join(home, ".claude", "agents");
const roleSettings = (home: string, role: string) => join(home, ".claude-brains", "roles", `${role}.settings.json`);

test("roles are linked into ~/.claude/agents and get a settings file hiding the other skills", () => {
  withFixture((checkout, home) => {
    addRole(checkout.root, "dev", ["alpha"]);
    const preview = run(checkout, home);
    assert.match(preview.stdout, /LINK: Claude Code role dev\.md/);
    assert.deepEqual(readdirSync(home), [], "preview must not create anything");
    const apply = run(checkout, home, ["--apply"]);
    assert.equal(apply.status, 0, apply.stdout + apply.stderr);
    assert.deepEqual(links(claudeAgents(home)), ["dev.md"]);
    assert.deepEqual(JSON.parse(readFileSync(roleSettings(home, "dev"), "utf8")), { skillOverrides: { beta: "off" } });
    assert.equal(run(checkout, home, ["--doctor"]).status, 0);
    const rollback = run(checkout, home, ["--rollback"]);
    assert.equal(rollback.status, 0, rollback.stdout + rollback.stderr);
    assert.deepEqual(readdirSync(home), [], "rollback removes role links and generated settings");
  });
});

test("a role name already taken is preserved and the apply ends INCOMPLETE", () => {
  withFixture((checkout, home) => {
    addRole(checkout.root, "dev", ["alpha"]);
    mkdirSync(claudeAgents(home), { recursive: true });
    writeFileSync(join(claudeAgents(home), "dev.md"), "mine\n");
    const apply = run(checkout, home, ["--apply"]);
    assert.equal(apply.status, 1);
    assert.match(apply.stdout, /CONFLICT \(preserved\): Claude Code role dev\.md/);
    assert.equal(readFileSync(join(claudeAgents(home), "dev.md"), "utf8"), "mine\n");
  });
});

test("doctor flags a role that lists a skill missing from the catalog", () => {
  withFixture((checkout, home) => {
    addRole(checkout.root, "dev", ["alpha", "ghost"]);
    const doctor = run(checkout, home, ["--doctor"]);
    assert.equal(doctor.status, 1);
    assert.match(doctor.stdout, /role dev lists absent skill 'ghost'/);
  });
});

test("--with-opencode-agents links opencode/agents into ~/.config/opencode/agents and rollback removes them", () => {
  withFixture((checkout, home) => {
    mkdirSync(join(checkout.root, "opencode", "agents"), { recursive: true });
    writeFileSync(join(checkout.root, "opencode", "agents", "dev.md"), "---\ndescription: x\nmode: primary\n---\nBody\n");
    const without = run(checkout, home, ["--apply"]);
    assert.equal(without.status, 0, without.stdout + without.stderr);
    assert.equal(existsSync(join(home, ".config")), false, "off by default");
    const apply = run(checkout, home, ["--apply", "--with-opencode-agents"]);
    assert.equal(apply.status, 0, apply.stdout + apply.stderr);
    const target = join(home, ".config", "opencode", "agents");
    assert.deepEqual(links(target), ["dev.md"]);
    assert.equal(readlinkSync(join(target, "dev.md")), join(checkout.root, "opencode", "agents", "dev.md"));
    assert.equal(run(checkout, home, ["--doctor"]).status, 0);
    const rollback = run(checkout, home, ["--rollback"]);
    assert.equal(rollback.status, 0, rollback.stdout + rollback.stderr);
    assert.equal(existsSync(join(target, "dev.md")), false);
  });
});

/** Every path under dir with its link target or content, to prove nothing changed. */
const snapshot = (dir: string, prefix = ""): string[] =>
  readdirSync(join(dir, prefix)).sort().flatMap((name) => {
    const rel = join(prefix, name);
    const full = join(dir, rel);
    const stat = lstatSync(full);
    if (stat.isSymbolicLink()) return [`${rel} -> ${readlinkSync(full)}`];
    return stat.isDirectory() ? [`${rel}/`, ...snapshot(dir, rel)] : [`${rel}: ${readFileSync(full, "utf8")}`];
  });

test("an install made before agents/ became roles/ gets the upgrade steps and no change on disk", () => {
  withFixture((checkout, home) => {
    addRole(checkout.root, "dev", ["alpha"]);
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    // Rewrite the install as the previous version left it.
    const oldSource = join(checkout.root, "agents", "dev.md");
    const link = join(claudeAgents(home), "dev.md");
    unlinkSync(link);
    symlinkSync(oldSource, link);
    writeFileSync(
      manifestPath(home),
      readFileSync(manifestPath(home), "utf8").replace(join(checkout.root, "roles", "dev.md"), oldSource),
    );
    const before = snapshot(home);
    assert.ok(before.includes(`.claude/agents/dev.md -> ${oldSource}`));
    for (const mode of ["--apply", "--rollback"]) {
      const result = run(checkout, home, [mode]);
      assert.equal(result.status, 1, mode);
      assert.match(result.stderr, /README\.md, section "Upgrading from v0\.5\.0 or\s+earlier"/, mode);
      assert.doesNotMatch(result.stderr, /RELOCATED/, mode);
      assert.deepEqual(snapshot(home), before, `${mode} must not change the home`);
    }
    const preview = run(checkout, home);
    assert.equal(preview.status, 0, preview.stderr);
    assert.match(preview.stdout, /OLD INSTALL/);
    assert.doesNotMatch(preview.stdout, /CONFLICT|LINK|Summary|--apply/, "the preview stops at the upgrade message");
    const doctor = run(checkout, home, ["--doctor"]);
    assert.equal(doctor.status, 1);
    assert.match(doctor.stdout, /OLD INSTALL/);
    assert.deepEqual(snapshot(home), before);
  });
  assert.match(readFileSync(join(ROOT, "README.md"), "utf8"), /^### Upgrading from v0\.5\.0 or earlier$/m);
});

/** alpha and beta as usual, plus the optional skills opt and other. */
const withOptional = (fn: (checkout: Checkout, home: string) => void): void =>
  withFixture((checkout, home) => {
    addSkill(checkout.root, "opt");
    addSkill(checkout.root, "other");
    writeFileSync(join(checkout.root, "profiles", "optional.list"), "# fixture\nopt\nother\n");
    fn(checkout, home);
  });

test("optional skills are left out by default, even when their name is taken", () => {
  withOptional((checkout, home) => {
    mkdirSync(join(claudeSkills(home), "opt"), { recursive: true });
    const preview = run(checkout, home);
    assert.match(preview.stdout, /OPTIONAL \(not linked; add --with-optional opt\)/);
    assert.match(preview.stdout, /Summary: 2 resources to install; 0 conflicts/);
    const apply = run(checkout, home, ["--apply"]);
    assert.equal(apply.status, 0, apply.stdout + apply.stderr);
    assert.deepEqual(links(claudeSkills(home)), ["alpha", "beta"]);
    const doctor = run(checkout, home, ["--doctor"]);
    assert.equal(doctor.status, 0, doctor.stdout);
    assert.match(doctor.stdout, /INFO: Claude Code 'opt' is your own/);
  });
});

test("--with-optional links the named skills, plain applies keep them and rollback removes them", () => {
  withOptional((checkout, home) => {
    const preview = run(checkout, home, ["--with-optional", "opt"]);
    assert.match(preview.stdout, /^LINK: Claude Code skill opt$/m);
    assert.deepEqual(readdirSync(home), []);
    assert.equal(run(checkout, home, ["--apply", "--with-optional", "opt"]).status, 0);
    assert.deepEqual(links(claudeSkills(home)), ["alpha", "beta", "opt"]);
    const manifest = readFileSync(manifestPath(home), "utf8");
    const plain = run(checkout, home, ["--apply"]);
    assert.equal(plain.status, 0, plain.stdout);
    assert.deepEqual(links(claudeSkills(home)), ["alpha", "beta", "opt"]);
    assert.equal(readFileSync(manifestPath(home), "utf8"), manifest);
    // The flag is repeatable and adds to what is already linked.
    const both = run(checkout, home, ["--apply", "--with-agents-skills", "--with-optional", "opt", "--with-optional", "other"]);
    assert.equal(both.status, 0, both.stdout);
    assert.deepEqual(links(claudeSkills(home)), ["alpha", "beta", "opt", "other"]);
    assert.deepEqual(links(agentsSkills(home)), ["alpha", "beta", "opt", "other"]);
    assert.equal(run(checkout, home, ["--doctor"]).status, 0);
    assert.equal(run(checkout, home, ["--rollback"]).status, 0);
    assert.deepEqual(readdirSync(home), []);
  });
});

test("deleting an optional link drops it: doctor stays clean and the next apply prunes the entry", () => {
  withOptional((checkout, home) => {
    assert.equal(run(checkout, home, ["--apply", "--with-optional", "opt"]).status, 0);
    unlinkSync(join(claudeSkills(home), "opt"));
    const doctor = run(checkout, home, ["--doctor"]);
    assert.equal(doctor.status, 0, doctor.stdout);
    assert.match(doctor.stdout, /STALE: .*\.claude\/skills\/opt/);
    const apply = run(checkout, home, ["--apply"]);
    assert.equal(apply.status, 0, apply.stdout);
    assert.match(apply.stdout, /PRUNED \(no longer managed\): \.claude\/skills\/opt/);
    assert.deepEqual(links(claudeSkills(home)), ["alpha", "beta"]);
    assert.doesNotMatch(readFileSync(manifestPath(home), "utf8"), /skills\/opt/);
  });
});

test("a requested optional skill whose name is taken is a conflict and is not overwritten", () => {
  withOptional((checkout, home) => {
    const mine = join(claudeSkills(home), "opt");
    mkdirSync(mine, { recursive: true });
    writeFileSync(join(mine, "SKILL.md"), "mine\n");
    const apply = run(checkout, home, ["--apply", "--with-optional", "opt"]);
    assert.equal(apply.status, 1);
    assert.match(apply.stdout, /CONFLICT \(preserved\): Claude Code skill opt/);
    assert.equal(readFileSync(join(mine, "SKILL.md"), "utf8"), "mine\n");
  });
});

test("--with-optional rejects unknown, non-optional and missing names with exit 2 and no change", () => {
  withOptional((checkout, home) => {
    for (const args of [["--with-optional", "ghost"], ["--with-optional", "alpha"], ["--with-optional", ""], ["--with-optional", "opt", "--with-optional", "ghost"]]) {
      const result = run(checkout, home, ["--apply", ...args]);
      assert.equal(result.status, 2, args.join(" "));
      assert.match(result.stderr, /Not an optional skill: .* Optional skills: opt other/);
    }
    const bare = spawnSync("/bin/bash", [checkout.script, "--home", home, "--apply", "--with-optional"], { encoding: "utf8", env: cleanEnv(home) });
    assert.equal(bare.status, 2);
    assert.match(bare.stderr, /needs a skill name/);
    assert.deepEqual(readdirSync(home), []);
  });
});

test("role settings switch off optional skills too, linked or not", () => {
  withOptional((checkout, home) => {
    addRole(checkout.root, "dev", ["alpha"]);
    assert.equal(run(checkout, home, ["--apply", "--with-optional", "opt"]).status, 0);
    assert.deepEqual(JSON.parse(readFileSync(roleSettings(home, "dev"), "utf8")), {
      skillOverrides: { beta: "off", opt: "off", other: "off" },
    });
  });
});

test("--with-optional together with --rollback or --doctor is refused with exit 2 and no change", () => {
  withOptional((checkout, home) => {
    assert.equal(run(checkout, home, ["--apply", "--with-optional", "opt"]).status, 0);
    const before = snapshot(home);
    for (const args of [["--rollback", "--with-optional", "opt"], ["--with-optional", "opt", "--rollback"], ["--doctor", "--with-optional", "opt"]]) {
      const result = run(checkout, home, args);
      assert.equal(result.status, 2, args.join(" "));
      assert.match(result.stderr, /--with-optional cannot be used with --(rollback|doctor)/);
      assert.deepEqual(snapshot(home), before, args.join(" "));
    }
  });
});

/** Puts a wrapper for `command` first in PATH; `body` runs with $real set to the real one. */
const withWrapper = (checkout: Checkout, home: string, command: string, body: string): NodeJS.ProcessEnv => {
  const bin = join(checkout.root, "wrapper-bin");
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, command), `#!/bin/sh\nreal=/bin/${command}\n${body}\n`);
  chmodSync(join(bin, command), 0o755);
  return cleanEnv(home, { PATH: `${bin}:${process.env.PATH ?? ""}` });
};

/** The home-relative paths recorded in the manifest, sorted. */
const recorded = (home: string): string[] =>
  readFileSync(manifestPath(home), "utf8").split("\n").filter(Boolean).map((line) => line.split("\t")[0]!).sort();

/** The home-relative paths of the links on disk, sorted. */
const linked = (home: string): string[] =>
  [...links(claudeSkills(home)).map((n) => `.claude/skills/${n}`), ...links(claudeAgents(home)).map((n) => `.claude/agents/${n}`)].sort();

/** Files left under ~/.claude-brains. */
const stateFiles = (home: string): string[] =>
  snapshot(home).filter((line) => line.startsWith(".claude-brains/") && !line.endsWith("/"));

for (const [signal, status] of [["HUP", 129], ["INT", 130], ["TERM", 143]] as const) {
  test(`SIG${signal} in the middle of a first apply removes the links made so far`, () => {
    withOptional((checkout, home) => {
      addRole(checkout.root, "dev", ["alpha"]);
      // The second link sends the signal, so it always lands mid-install.
      const env = withWrapper(checkout, home, "ln", `$real "$@" || exit 1\ncase "$3" in */beta) kill -${signal} $PPID ;; esac`);
      const stopped = run(checkout, home, ["--apply"], env);
      assert.match(stopped.stdout, /LINKED: Claude Code skill alpha/);
      assert.equal(stopped.status, status, stopped.stdout + stopped.stderr);
      assert.deepEqual(linked(home), []);
      assert.deepEqual(stateFiles(home), []);
      assert.equal(run(checkout, home, ["--apply"]).status, 0);
      assert.deepEqual(recorded(home), linked(home));
      assert.equal(run(checkout, home, ["--rollback"]).status, 0);
      assert.deepEqual(readdirSync(home), []);
    });
  });

  test(`SIG${signal} while an existing install is updated leaves that install as it was`, () => {
    withOptional((checkout, home) => {
      addRole(checkout.root, "dev", ["alpha"]);
      assert.equal(run(checkout, home, ["--apply", "--with-optional", "opt"]).status, 0);
      const before = snapshot(home);
      addSkill(checkout.root, "gamma");
      const env = withWrapper(checkout, home, "ln", `$real "$@" || exit 1\nkill -${signal} $PPID`);
      const stopped = run(checkout, home, ["--apply"], env);
      assert.equal(stopped.status, status, stopped.stdout + stopped.stderr);
      assert.deepEqual(snapshot(home), before);
    });
  });

  test(`SIG${signal} while the manifest is replaced does not separate links and manifest`, () => {
    withFixture((checkout, home) => {
      addRole(checkout.root, "dev", ["alpha"]);
      const env = withWrapper(checkout, home, "mv", `$real "$@" || exit 1\nkill -${signal} $PPID`);
      const result = run(checkout, home, ["--apply"], env);
      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.deepEqual(recorded(home), linked(home));
      assert.equal(run(checkout, home, ["--doctor"]).status, 0);
    });
  });
}

test("a failed write of the role settings keeps links and manifest in step", { skip: process.getuid?.() === 0 }, () => {
  withOptional((checkout, home) => {
    addRole(checkout.root, "dev", ["alpha"]);
    assert.equal(run(checkout, home, ["--apply", "--with-optional", "opt"]).status, 0);
    const before = snapshot(home);
    addSkill(checkout.root, "gamma");
    const rolesDir = dirname(roleSettings(home, "dev"));
    chmodSync(roleSettings(home, "dev"), 0o444);
    chmodSync(rolesDir, 0o555);
    try {
      const failed = run(checkout, home, ["--apply"]);
      assert.notEqual(failed.status, 0);
      assert.match(failed.stdout, /LINKED: Claude Code skill gamma/, "the failure comes after the links");
      assert.deepEqual(snapshot(home), before);
    } finally {
      chmodSync(rolesDir, 0o755);
      chmodSync(roleSettings(home, "dev"), 0o644);
    }
    const again = run(checkout, home, ["--apply"]);
    assert.equal(again.status, 0, again.stdout + again.stderr);
    assert.deepEqual(links(claudeSkills(home)), ["alpha", "beta", "gamma", "opt"]);
    assert.deepEqual(recorded(home), linked(home));
  });
});

test("a failed first apply leaves no role settings behind", () => {
  withFixture((checkout, home) => {
    addRole(checkout.root, "dev", ["alpha"]);
    addRole(checkout.root, "ops", ["beta"]);
    const env = withWrapper(checkout, home, "mv", 'for last; do :; done\ncase "$last" in */manifest) exit 73 ;; esac\nexec $real "$@"');
    assert.notEqual(run(checkout, home, ["--apply"], env).status, 0);
    assert.deepEqual(linked(home), []);
    assert.deepEqual(stateFiles(home), []);
  });
});

test("apply refuses a role settings path that is a link or a directory before changing anything", () => {
  for (const kind of ["link", "dangling link", "directory"]) {
    withOptional((checkout, home) => {
      addRole(checkout.root, "dev", ["alpha"]);
      const target = roleSettings(home, "dev");
      mkdirSync(dirname(target), { recursive: true });
      if (kind === "directory") mkdirSync(target);
      else symlinkSync(join(home, "precious"), target);
      if (kind === "link") writeFileSync(join(home, "precious"), "mine\n");
      const before = snapshot(home);
      const apply = run(checkout, home, ["--apply", "--with-optional", "opt"]);
      assert.equal(apply.status, 1, kind);
      assert.match(apply.stderr, /dev\.settings\.json/, kind);
      assert.deepEqual(snapshot(home), before, kind);
    });
  }
});

test("rollback removes the settings of catalog roles only", () => {
  withFixture((checkout, home) => {
    addRole(checkout.root, "dev", ["alpha"]);
    addRole(checkout.root, "ops", ["beta"]);
    assert.equal(run(checkout, home, ["--apply"]).status, 0);
    const mine = roleSettings(home, "custom");
    writeFileSync(mine, "mine\n");
    // A link put there after the install is the user's too.
    writeFileSync(join(home, "precious"), "mine\n");
    unlinkSync(roleSettings(home, "ops"));
    symlinkSync(join(home, "precious"), roleSettings(home, "ops"));
    const rollback = run(checkout, home, ["--rollback"]);
    assert.equal(rollback.status, 0, rollback.stdout + rollback.stderr);
    assert.deepEqual(readdirSync(dirname(mine)).sort(), ["custom.settings.json", "ops.settings.json"]);
    assert.equal(readFileSync(mine, "utf8"), "mine\n");
    assert.equal(readFileSync(join(home, "precious"), "utf8"), "mine\n");
    assert.equal(existsSync(manifestPath(home)), false);
  });
});
