#!/usr/bin/env node
// Reports (and optionally applies) upstream changes for skills copied by hand.
//
// Scope: rows of THIRD_PARTY_NOTICES.md that are not in skills-lock.json (those
// go through `npx skills update` and extra/skills/update-skills). Base commits
// live in skills-upstream.json.
//
// States: up-to-date | auto-updatable | needs-merge | no-base | no-path | unreachable.
// `unreachable` means GitHub could not be queried (offline, rate limit, not authenticated):
// nothing was checked, and the script exits non-zero so a cron job cannot read it as success.
//
// Usage: node scripts/check-upstream.mjs [--pin] [--apply] [--prompt-file <path>] [skill...]
//   (default)             read-only report; prints a paste-ready prompt per needs-merge skill
//   --pin                 record a base commit for skills without one, only on an exact match
//   --apply               update auto-updatable skills in the working tree (never commits)
//   --prompt-file <path>  also write the prompts to a file
// Requires the GitHub CLI (`gh`) to be authenticated.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PINS = join(ROOT, "skills-upstream.json");
const SCAN = 30;

// ---- pure helpers (tested) ----

export const parseNotices = (text) =>
  [...text.matchAll(/^\| `([^`]+)` \| https:\/\/github\.com\/([^/\s]+\/[^/\s)]+)(?: \(`([^`]+)`)?/gm)].map((m) => ({
    name: m[1],
    repo: m[2],
    path: m[3] && !/[*{]/.test(m[3]) ? m[3] : null,
  }));

export const bodyOf = (text) => text.replace(/^---\n[\s\S]*?\n---\n/, "").trim();

export const frontmatterCommit = (text) => text.match(/^\s+commit:\s*([0-9a-f]{40})\s*$/m)?.[1] ?? null;

// state of one skill given what was learned about it
// `head` is the upstream commit (null when GitHub could not be queried); `untouched` says whether
// the skill's directory is identical between pin and head (true / false, null when the comparison failed)
export const classify = ({ path, pin, head, matchesPin, untouched }) => {
  if (!path) return "no-path";
  if (head === null) return "unreachable";
  if (!pin) return "no-base";
  if (pin === head || untouched === true) return "up-to-date";
  if (untouched === null) return "unreachable";
  return matchesPin ? "auto-updatable" : "needs-merge";
};

export const mergePrompt = ({ name, localDir, repo, path, base, head }) =>
  [
    `Update the skill \`${name}\` in this repository from its upstream.`,
    `- Local files: ${localDir}`,
    `- Upstream: https://github.com/${repo}/tree/${head}/${path}`,
    `- Recorded base: ${base ?? "unknown"}; upstream now: ${head}`,
    base ? `- Upstream changes since the base: https://github.com/${repo}/compare/${base}...${head}` : "",
    "Port the upstream changes and keep the local adaptations (frontmatter metadata, path remaps, trimmed sections).",
    "Do not commit. Afterwards set the skill's entry in skills-upstream.json to the new head and run",
    "`node scripts/generate-skills-catalog.mjs` and `npm test`.",
  ]
    .filter(Boolean)
    .join("\n");

// ---- GitHub access ----

let lastError = null;

const gh = (endpoint) => {
  try {
    return JSON.parse(execFileSync("gh", ["api", endpoint], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] }));
  } catch (e) {
    lastError = String(e.stderr || e.message || "gh failed").trim().split("\n")[0];
    return null;
  }
};

const remoteHead = (repo, path) => gh(`repos/${repo}/commits?path=${encodeURIComponent(path)}&per_page=1`)?.[0]?.sha ?? null;

// every file under an upstream directory at a ref: [{ rel, sha, url }]
const remoteFiles = (repo, dir, ref) => {
  const entries = gh(`repos/${repo}/contents/${dir}?ref=${ref}`);
  if (!Array.isArray(entries)) return null;
  const out = [];
  for (const e of entries) {
    if (e.type === "dir") {
      const sub = remoteFiles(repo, e.path, ref);
      if (!sub) return null;
      out.push(...sub.map((f) => ({ ...f, rel: `${e.name}/${f.rel}` })));
    } else out.push({ rel: e.name, sha: e.sha, path: e.path });
  }
  return out;
};

const remoteText = (repo, path, ref) => {
  const j = gh(`repos/${repo}/contents/${path}?ref=${ref}`);
  return j?.content ? Buffer.from(j.content, "base64").toString("utf8") : null;
};

// true when no file under `dir` differs between `base` and `head` (a base may be a repo-wide
// snapshot newer than the last commit touching the directory); null when the comparison failed
const untouchedBetween = (repo, dir, base, head) => {
  const cmp = gh(`repos/${repo}/compare/${base}...${head}`);
  if (!cmp?.files) return null;
  if (cmp.total_commits === 0) return true;
  return cmp.files.length < 300 && !cmp.files.some((f) => f.filename.startsWith(`${dir}/`) && (f.additions > 0 || f.deletions > 0 || f.status !== "modified"));
};

const blobSha = (file) => execFileSync("git", ["hash-object", file], { encoding: "utf8" }).trim();

const localDirOf = (name) => [join(ROOT, ".agents", "skills", name), join(ROOT, "extra", "skills", name)].find((d) => existsSync(join(d, "SKILL.md")));

// true when every upstream file at `ref` is present and identical locally
// (SKILL.md compared by body; local-only files such as LICENSE are ignored)
const localMatches = (repo, path, ref, localDir) => {
  const files = remoteFiles(repo, path, ref);
  if (!files) return false;
  for (const f of files) {
    const local = join(localDir, f.rel);
    if (!existsSync(local)) return false;
    if (f.rel === "SKILL.md") {
      const up = remoteText(repo, f.path, ref);
      if (up === null || bodyOf(up) !== bodyOf(readFileSync(local, "utf8"))) return false;
    } else if (blobSha(local) !== f.sha) return false;
  }
  return true;
};

// ---- main ----

const readPins = () => (existsSync(PINS) ? JSON.parse(readFileSync(PINS, "utf8")) : { version: 1, skills: {} });
const writePins = (pins) => writeFileSync(PINS, JSON.stringify(pins, null, 2) + "\n");

const run = () => {
  const args = process.argv.slice(2);
  const flag = (f) => args.includes(f);
  const promptFile = args.includes("--prompt-file") ? args[args.indexOf("--prompt-file") + 1] : null;
  const only = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--prompt-file");

  const locked = new Set(Object.keys(JSON.parse(readFileSync(join(ROOT, "skills-lock.json"), "utf8")).skills ?? {}));
  const pins = readPins();
  const rows = parseNotices(readFileSync(join(ROOT, "THIRD_PARTY_NOTICES.md"), "utf8")).filter((r) => !locked.has(r.name) && (!only.length || only.includes(r.name)));

  if (flag("--apply")) {
    const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: ROOT, encoding: "utf8" }).trim();
    if (dirty) {
      console.error("Working tree is not clean; commit or stash first so the update is easy to review.");
      process.exit(1);
    }
  }

  const prompts = [];
  const report = [];
  for (const r of rows) {
    const localDir = localDirOf(r.name);
    if (!localDir) continue;
    const entry = pins.skills[r.name] ?? null;
    let pin = r.path ? (entry?.commit ?? frontmatterCommit(readFileSync(join(localDir, "SKILL.md"), "utf8"))) : null;
    lastError = null;
    const head = r.path ? remoteHead(r.repo, r.path) : null;

    if (flag("--pin") && r.path && !pin && head) {
      const commits = gh(`repos/${r.repo}/commits?path=${encodeURIComponent(r.path)}&per_page=${SCAN}`) ?? [];
      const hit = commits.find((c) => localMatches(r.repo, r.path, c.sha, localDir));
      if (hit) {
        pin = hit.sha;
        pins.skills[r.name] = { repo: r.repo, path: r.path, commit: pin, basis: "exact" };
      }
    } else if (pin && !entry && r.path) {
      pins.skills[r.name] = { repo: r.repo, path: r.path, commit: pin, basis: "frontmatter" };
    }

    const untouched = pin && head && pin !== head ? untouchedBetween(r.repo, r.path, pin, head) : undefined;
    const matchesPin = untouched === false ? localMatches(r.repo, r.path, pin, localDir) : false;
    const state = classify({ path: r.path, pin, head, matchesPin, untouched });
    report.push([r.name, state, pin?.slice(0, 8) ?? "-", head?.slice(0, 8) ?? "-", state === "unreachable" ? (lastError ?? "GitHub query failed") : ""]);

    if (state === "needs-merge") prompts.push(mergePrompt({ name: r.name, localDir: localDir.replace(`${ROOT}/`, ""), repo: r.repo, path: r.path, base: pin, head }));

    if (state === "auto-updatable" && flag("--apply")) {
      const files = remoteFiles(r.repo, r.path, head);
      for (const f of files) {
        const text = remoteText(r.repo, f.path, head);
        const target = join(localDir, f.rel);
        mkdirSync(dirname(target), { recursive: true });
        if (f.rel === "SKILL.md" && existsSync(target)) {
          const local = readFileSync(target, "utf8");
          const fm = local.match(/^---\n[\s\S]*?\n---\n/)?.[0] ?? "";
          writeFileSync(target, `${fm}\n${bodyOf(text)}\n`);
        } else writeFileSync(target, text);
      }
      pins.skills[r.name] = { repo: r.repo, path: r.path, commit: head, basis: "exact" };
      report[report.length - 1][1] = "updated";
    }
  }

  if (flag("--pin") || flag("--apply")) writePins(pins);

  const w = Math.max(...report.map((x) => x[0].length));
  for (const [name, state, base, head, why] of report) console.log(`${name.padEnd(w)}  ${state.padEnd(15)} base ${base}  upstream ${head}${why ? `  (${why})` : ""}`);
  console.log(`\nLock-managed skills (${locked.size}) are not checked here: use extra/skills/update-skills.`);
  if (flag("--apply")) {
    execFileSync("node", [join(ROOT, "scripts", "generate-skills-catalog.mjs")], { stdio: "inherit" });
    console.log("Updated skills are live immediately (global links point at this checkout). Review with git diff; nothing was committed.");
  }
  if (prompts.length) {
    const text = prompts.join("\n\n---\n\n");
    console.log(`\n${prompts.length} skill(s) need a manual merge. Paste each prompt to an agent:\n\n${text}`);
    if (promptFile) writeFileSync(promptFile, text + "\n");
  }
  const unreachable = report.filter((x) => x[1] === "unreachable").length;
  if (unreachable) {
    console.error(`\n${unreachable} skill(s) could not be checked because GitHub was unreachable; this is not an up-to-date result.`);
    process.exitCode = 2;
  }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) run();
