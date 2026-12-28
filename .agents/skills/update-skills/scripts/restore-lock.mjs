#!/usr/bin/env node
// Usage: restore-lock.mjs <lock-before.json> <skill-name>...
// `npx skills update` rewrites skills-lock.json wholesale: it drops "version",
// reorders keys, blanks computedHash on untouched skills and adds "commit".
// This restores the pre-update lockfile and carries over only the entries of
// the skills that were actually updated (without "commit").
import { readFileSync, writeFileSync } from "node:fs";

const [beforePath, ...updated] = process.argv.slice(2);
if (!beforePath || updated.length === 0) {
  console.error("usage: restore-lock.mjs <lock-before.json> <skill-name>...");
  process.exit(2);
}
const lockPath = "skills-lock.json";
const before = JSON.parse(readFileSync(beforePath, "utf8"));
const after = JSON.parse(readFileSync(lockPath, "utf8"));

const order = ["source", "sourceType", "skillPath", "computedHash"];
const skills = {};
for (const [name, entry] of Object.entries(before.skills)) {
  if (!updated.includes(name)) {
    skills[name] = entry;
    continue;
  }
  const next = after.skills?.[name];
  if (!next?.computedHash) {
    console.error(`no usable updated entry for ${name}; keeping the old one`);
    skills[name] = entry;
    continue;
  }
  skills[name] = Object.fromEntries(order.filter((k) => k in next).map((k) => [k, next[k]]));
}
writeFileSync(lockPath, JSON.stringify({ ...before, skills }, null, 2) + "\n");
console.log(`restored ${lockPath}; carried over: ${updated.join(", ")}`);
