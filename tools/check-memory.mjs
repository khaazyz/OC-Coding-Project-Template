#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { parseFrontmatterStrict, parseSemver, cmpSemver, isValidDate, daysIntoPast, findSecretHits, resolveWithin, sha256Text } from "./lib/common.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const defaultTemplateDir = path.resolve(scriptDir, "..");

function usage() {
  console.log("Usage: node tools/check-memory.mjs [--project <dir>] [--files-dir <dir>] [--workspace <dir>] [--template <dir>] [--json]");
  console.log("");
  console.log("Strict checks for the project memory (.md system): strict YAML frontmatter, schema,");
  console.log("semantic version, calendar dates, path identity, required content, subagent/research limits,");
  console.log("secret scan across workspace, drafts, scratch and research reports.");
}

function parseArgs(argv) {
  const args = { project: process.cwd(), filesDir: null, workspace: null, workspaceFilesDir: null, template: defaultTemplateDir, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--json") args.json = true;
    else if (a === "--project" || a === "--files-dir" || a === "--workspace" || a === "--workspace-files-dir" || a === "--template") {
      const key = a === "--files-dir" ? "filesDir" : a === "--workspace-files-dir" ? "workspaceFilesDir" : a.slice(2);
      const val = argv[i + 1];
      if (!val) throw new Error("Missing value for " + a);
      args[key] = val;
      i++;
    } else if (a.startsWith("--project=")) args.project = a.slice(10);
    else if (a.startsWith("--files-dir=")) args.filesDir = a.slice(12);
    else if (a.startsWith("--workspace=")) args.workspace = a.slice(12);
    else if (a.startsWith("--workspace-files-dir=")) args.workspaceFilesDir = a.slice(22);
    else if (a.startsWith("--template=")) args.template = a.slice(11);
    else throw new Error("Unknown argument: " + a);
  }
  return args;
}

function isNonEmptyString(v) { return typeof v === "string" && v.trim().length > 0; }
function isInt(v) { return typeof v === "number" && Number.isFinite(v) && Number.isInteger(v); }
function lineCount(s) { return String(s || "").split(/\r?\n/).length; }
function headingCount(s) { return (String(s || "").match(/^#{1,6}\s+\S/gm) || []).length; }
function readSafe(p) { try { return fs.readFileSync(p, "utf8"); } catch { return null; } }
function realOrResolve(p) { try { return fs.realpathSync(p); } catch { return path.resolve(p); } }

const args = parseArgs(process.argv.slice(2));
if (args.help) { usage(); process.exit(0); }

const projectDir = path.resolve(args.project);
const filesDir = args.filesDir ? path.resolve(args.filesDir) : projectDir;
const workspaceDir = args.workspace ? path.resolve(args.workspace) : null;
const workspaceFilesDir = args.workspaceFilesDir ? path.resolve(args.workspaceFilesDir) : workspaceDir;
const templateDir = path.resolve(args.template);
const results = [];
function add(level, check, message, file) { results.push({ level, check, message, ...(file ? { file } : {}) }); }
function pass(check, message) { add("pass", check, message); }
function warn(check, message) { add("warn", check, message); }
function fail(check, message) { add("fail", check, message); }

const requiredFiles = ["AGENTS.md", "PROJECT.md", "ARCHITECTURE.md", "INFRASTRUCTURE.md", "TASKS.md", "DECISIONS.md", "DEPLOYMENT.md", "TASKS-ARCHIVE.md", "SCRATCH.md", "CHANGE.md", "RELEASES.md"];
const minBytes = { "AGENTS.md": 200, "PROJECT.md": 60, "ARCHITECTURE.md": 60, "INFRASTRUCTURE.md": 60, "TASKS.md": 80, "DECISIONS.md": 40, "DEPLOYMENT.md": 60, "TASKS-ARCHIVE.md": 20, "SCRATCH.md": 20, "CHANGE.md": 60, "RELEASES.md": 100 };
const minHeadings = { "AGENTS.md": 3, "PROJECT.md": 2, "ARCHITECTURE.md": 2, "INFRASTRUCTURE.md": 1, "TASKS.md": 2, "DECISIONS.md": 1, "DEPLOYMENT.md": 1, "TASKS-ARCHIVE.md": 1, "SCRATCH.md": 1, "CHANGE.md": 1, "RELEASES.md": 1 };

let templateVersion = null;
const masterText = readSafe(path.join(templateDir, "MASTER-PROMPT.md"));
if (masterText) {
  const parsedTemplate = parseFrontmatterStrict(masterText);
  if (parsedTemplate.data && parseSemver(parsedTemplate.data.template_version)) templateVersion = String(parsedTemplate.data.template_version);
}

// 1. Files
const contents = {};
for (const f of requiredFiles) {
  const p = path.join(filesDir, f);
  if (!fs.existsSync(p)) { fail("files", "Missing required file: " + f, f); continue; }
  const st = fs.statSync(p);
  if (!st.isFile() || st.size === 0) { fail("files", "File is empty or not a regular file: " + f, f); continue; }
  const text = fs.readFileSync(p, "utf8");
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes < minBytes[f]) { fail("files", f + " too small (" + bytes + " bytes, minimum " + minBytes[f] + ")", f); continue; }
  const hc = headingCount(text);
  if (hc < minHeadings[f]) { fail("files", f + " has too few markdown headings (" + hc + ", minimum " + minHeadings[f] + ")", f); continue; }
  contents[f] = text;
  pass("files", f + " present (" + bytes + " bytes, " + hc + " headings)");
}


// 1b. Required sections (localized-tolerant keywords)
const sectionGroups = {
  "AGENTS.md": [/projekt|project/i, /system|rolle|role/i, /build|test/i, /regel|rule/i, /start/i],
  "PROJECT.md": [/project|projekt/i, /ziel|goal|zweck|overview|übersicht/i],
  "ARCHITECTURE.md": [/architektur|architecture|aufbau|module/i],
  "INFRASTRUCTURE.md": [/system|infra/i],
  "TASKS.md": [/aufgabe|task/i, /bug/i],
  "DECISIONS.md": [/D-\d+|entscheid|decision/i],
  "DEPLOYMENT.md": [/build|deploy|release|update/i],
  "TASKS-ARCHIVE.md": [/archiv|archive/i],
  "SCRATCH.md": [/tempor|scratch|notiz/i],
  "CHANGE.md": [/added|neu/i, /fixed|behoben/i],
  "RELEASES.md": [/build/i, /test/i, /deploy/i, /rollback/i]
};
for (const [f, groups] of Object.entries(sectionGroups)) {
  if (!contents[f]) continue;
  const missing = groups.filter(re => !re.test(contents[f])).length;
  if (missing > 0) fail("sections", f + " is missing " + missing + " required section topic(s)", f);
  else pass("sections", f + " required section topics present");
}

// 2. Strict frontmatter
let fm = null;
if (contents["AGENTS.md"]) {
  const parsed = parseFrontmatterStrict(contents["AGENTS.md"]);
  if (parsed.errors.length > 0) {
    for (const e of parsed.errors) fail("frontmatter", e, "AGENTS.md");
  } else if (!parsed.data) { fail("frontmatter", "AGENTS.md has no valid frontmatter", "AGENTS.md"); }
  else { fm = parsed.data; pass("frontmatter", "AGENTS.md frontmatter parsed strictly"); }
}

if (fm) {
  const requiredKeys = [
    "project", "project_path", "template_version", "setup_complete", "setup_date", "version_control",
    "backup_location", "docs_language", "build_command", "test_command", "lint_command", "deploy_command",
    "approval_required", "last_memory_lint", "learning_loop", "learning_skill_mode", "learning_review_mode",
    "learning_review_interval", "research_enabled", "research_default_depth", "research_report_dir",
    "research_language", "research_watch_interval", "subagents_mode", "subagent_max_workers",
    "subagent_max_readonly", "subagent_max_depth", "subagent_timeout_scout_s", "subagent_timeout_reviewer_s",
    "subagent_timeout_worker_s", "subagent_timeout_tester_s", "subagent_timeout_max_s"
  ];
  const optionalKeys = ["openclaw_version", "compatibility_checked_at", "last_learning_review", "last_research_watch", "app_version", "versioning_scheme", "last_release", "release_channel"];
  const allowedKeys = new Set([...requiredKeys, ...optionalKeys]);
  for (const k of requiredKeys) if (!(k in fm)) fail("frontmatter", "Missing frontmatter key: " + k);
  for (const k of Object.keys(fm)) if (!allowedKeys.has(k)) fail("frontmatter", "Unknown frontmatter key: " + k);
  if (requiredKeys.every(k => k in fm)) pass("frontmatter", "All required frontmatter keys present; no unknown keys");
  for (const k of ["compatibility_checked_at", "last_learning_review", "last_research_watch", "last_release"]) {
    if (isNonEmptyString(fm[k])) {
      if (!isValidDate(fm[k])) fail("frontmatter", k + " is not a valid calendar date (YYYY-MM-DD)");
      else if (daysIntoPast(fm[k]) < 0) fail("frontmatter", k + " is in the future: " + fm[k]);
    }
  }
  if (isNonEmptyString(fm.app_version) && !parseSemver(fm.app_version)) fail("app-version", "app_version is not valid semver (X.Y.Z): " + fm.app_version);
  if (isNonEmptyString(fm.versioning_scheme) && /[<>]/.test(fm.versioning_scheme)) fail("frontmatter", "versioning_scheme contains a placeholder");
  if (isNonEmptyString(fm.release_channel) && /[<>]/.test(fm.release_channel)) fail("frontmatter", "release_channel contains a placeholder");

  const frontmatterStringKeys = ["project", "project_path", "template_version", "version_control", "backup_location", "docs_language", "learning_skill_mode", "learning_review_mode", "learning_review_interval", "research_default_depth", "research_report_dir", "research_language", "research_watch_interval", "subagents_mode", "app_version", "versioning_scheme", "release_channel"];
  for (const k of frontmatterStringKeys) {
    if (isNonEmptyString(fm[k]) && /[<>]/.test(fm[k])) fail("placeholders", "Frontmatter key " + k + " contains a placeholder: " + fm[k]);
  }

  if (!isNonEmptyString(fm.project) || /[<>]/.test(String(fm.project))) fail("frontmatter", "project must be a non-empty string without placeholders");
  if (!isNonEmptyString(fm.project_path) || /[<>]/.test(String(fm.project_path))) fail("frontmatter", "project_path must be a non-empty string without placeholders");
  else if (!path.isAbsolute(String(fm.project_path))) fail("path", "project_path must be absolute: " + fm.project_path);
  else {
    const cfgPath = realOrResolve(String(fm.project_path));
    const actualPath = realOrResolve(projectDir);
    if (!fs.existsSync(cfgPath) || !fs.statSync(cfgPath).isDirectory()) fail("path", "project_path does not exist or is not a directory: " + fm.project_path);
    else if (cfgPath !== actualPath) fail("path", "project_path (" + cfgPath + ") does not match checked project directory (" + actualPath + ")");
    else pass("path", "project_path exists and matches project directory");
  }

  if (!isNonEmptyString(fm.template_version)) fail("template-version", "template_version missing");
  else {
    const pv = parseSemver(fm.template_version);
    if (!pv) fail("template-version", "template_version is not valid semver (X.Y.Z): " + fm.template_version);
    else if (templateVersion) {
      const c = cmpSemver(String(fm.template_version), templateVersion);
      if (c < 0) warn("template-version", "template_version " + fm.template_version + " is older than template " + templateVersion + " (see MIGRATIONS.md)");
      else if (c > 0) warn("template-version", "template_version " + fm.template_version + " is newer than template " + templateVersion);
      else pass("template-version", "template_version matches template " + templateVersion);
    }
  }

  if (typeof fm.setup_complete !== "boolean") fail("setup", "setup_complete must be true or false");
  else if (!fm.setup_complete) warn("setup", "setup_complete is false (setup not finished)");
  else pass("setup", "setup_complete is true");

  if (isNonEmptyString(fm.setup_date)) {
    if (!isValidDate(fm.setup_date)) fail("setup", "setup_date is not a valid calendar date (YYYY-MM-DD)");
    else if (daysIntoPast(fm.setup_date) < 0) fail("setup", "setup_date is in the future: " + fm.setup_date);
  } else if (fm.setup_complete === true) fail("setup", "setup_date missing while setup_complete is true");

  if (!["git", "none", "other"].includes(String(fm.version_control))) fail("frontmatter", "version_control must be git, none or other");
  else pass("version_control", "version_control=" + fm.version_control);

  if (!isNonEmptyString(fm.backup_location)) fail("backup", "backup_location missing");
  else if (!fs.existsSync(path.resolve(projectDir, String(fm.backup_location)))) warn("backup", "backup_location does not exist yet: " + fm.backup_location);

  if (!isNonEmptyString(fm.docs_language)) fail("frontmatter", "docs_language missing");
  else if (!/^[a-z]{2}(-[A-Za-z]{2})?$/.test(String(fm.docs_language))) fail("frontmatter", "docs_language must look like de or en-US: " + fm.docs_language);

  for (const k of ["build_command", "test_command", "lint_command", "deploy_command"]) {
    if (typeof fm[k] !== "string" || fm[k].trim() === "") fail("frontmatter", k + " must be a non-empty string (use n/a if none)");
  }
  if (typeof fm.approval_required !== "boolean") fail("frontmatter", "approval_required must be true or false");

  if (!isNonEmptyString(fm.last_memory_lint)) {
    if (fm.setup_complete === true) warn("memory-lint", "last_memory_lint is empty");
  } else if (!isValidDate(fm.last_memory_lint)) fail("memory-lint", "last_memory_lint is not a valid calendar date (YYYY-MM-DD)");
  else {
    const d = daysIntoPast(fm.last_memory_lint);
    if (d < 0) fail("memory-lint", "last_memory_lint is in the future: " + fm.last_memory_lint);
    else if (d > 7) warn("memory-lint", "last_memory_lint is " + d + " days old (run memory lint)");
    else pass("memory-lint", "last_memory_lint is fresh (" + d + " days)");
  }

  if (typeof fm.learning_loop !== "boolean") fail("learning", "learning_loop must be true or false");
  if (!["auto", "manual", "off"].includes(String(fm.learning_skill_mode))) fail("learning", "learning_skill_mode must be auto, manual or off");
  if (!["propose", "apply", "off"].includes(String(fm.learning_review_mode))) fail("learning", "learning_review_mode must be propose, apply or off");
  if (!["daily", "weekly", "monthly", "off"].includes(String(fm.learning_review_interval))) fail("learning", "learning_review_interval must be daily, weekly, monthly or off");
  if (fm.learning_loop === true) pass("learning", "learning_loop enabled (skills=" + fm.learning_skill_mode + ", review=" + fm.learning_review_mode + "/" + fm.learning_review_interval + ")");

  if (typeof fm.research_enabled !== "boolean") fail("research", "research_enabled must be true or false");
  if (!["quick", "brief", "deep"].includes(String(fm.research_default_depth))) fail("research", "research_default_depth must be quick, brief or deep");
  if (!isNonEmptyString(fm.research_report_dir)) fail("research", "research_report_dir missing");
  else {
    if (path.isAbsolute(String(fm.research_report_dir))) fail("research", "research_report_dir must be relative to project_path: " + fm.research_report_dir);
    const rr = resolveWithin(projectDir, String(fm.research_report_dir));
    if (!rr.ok) fail("research", "research_report_dir escapes project_path: " + fm.research_report_dir);
    else if (fm.research_enabled === true && !fs.existsSync(rr.abs)) warn("research", "research_report_dir does not exist yet: " + fm.research_report_dir);
  }
  if (!isNonEmptyString(fm.research_language)) fail("research", "research_language missing");
  else if (!/^[a-z]{2}(-[A-Za-z]{2})?$/.test(String(fm.research_language))) fail("research", "research_language must look like de or en-US: " + fm.research_language);
  if (!["off", "daily", "weekly", "monthly"].includes(String(fm.research_watch_interval))) fail("research", "research_watch_interval must be off, daily, weekly or monthly");
  if (fm.research_enabled === true) pass("research", "research enabled (depth=" + fm.research_default_depth + ", dir=" + fm.research_report_dir + ", language=" + fm.research_language + ")");

  if (!["disabled", "read-only", "full"].includes(String(fm.subagents_mode))) fail("subagents", "subagents_mode must be disabled, read-only or full");
  else pass("subagents", "subagents_mode=" + fm.subagents_mode);

  const subIntKeys = ["subagent_max_workers", "subagent_max_readonly", "subagent_max_depth", "subagent_timeout_scout_s", "subagent_timeout_reviewer_s", "subagent_timeout_worker_s", "subagent_timeout_tester_s", "subagent_timeout_max_s"];
  for (const k of subIntKeys) if (!isInt(fm[k])) fail("subagents", k + " must be an integer");

  if (isInt(fm.subagent_max_workers) && (fm.subagent_max_workers < 1 || fm.subagent_max_workers > 2)) fail("subagents", "subagent_max_workers must be 1 or 2");
  if (isInt(fm.subagent_max_readonly) && (fm.subagent_max_readonly < 0 || fm.subagent_max_readonly > 2)) fail("subagents", "subagent_max_readonly must be 0, 1 or 2");
  if (isInt(fm.subagent_max_workers) && isInt(fm.subagent_max_readonly) && fm.subagent_max_workers + fm.subagent_max_readonly > 4) fail("subagents", "total active subagents (workers + read-only) must not exceed 4");
  if (isInt(fm.subagent_max_depth) && fm.subagent_max_depth !== 1) fail("subagents", "subagent_max_depth must be 1 (no nesting)");
  if (String(fm.version_control) === "none" && isInt(fm.subagent_max_workers) && fm.subagent_max_workers > 1) fail("subagents", "version_control=none requires max 1 write worker (serial)");

  const roleTimeouts = ["subagent_timeout_scout_s", "subagent_timeout_reviewer_s", "subagent_timeout_worker_s", "subagent_timeout_tester_s"];
  for (const k of roleTimeouts) if (isInt(fm[k]) && (fm[k] <= 0 || fm[k] > 3600)) fail("subagents", k + " must be between 1 and 3600");
  if (isInt(fm.subagent_timeout_max_s)) {
    if (fm.subagent_timeout_max_s <= 0 || fm.subagent_timeout_max_s > 3600) fail("subagents", "subagent_timeout_max_s must be between 1 and 3600");
    for (const k of roleTimeouts) if (isInt(fm[k]) && isInt(fm.subagent_timeout_max_s) && fm[k] > fm.subagent_timeout_max_s) fail("subagents", k + " exceeds subagent_timeout_max_s");
  }
}

// 3. Placeholders in project memory docs (warning)
let placeholderCount = 0;
for (const f of Object.keys(contents)) {
  const matches = contents[f].match(/<[A-Za-zÄÖÜäöüß0-9_]{1,40}>|<[.]{3}>/g);
  if (matches) placeholderCount += matches.length;
}
if (placeholderCount > 0) warn("placeholders", placeholderCount + " placeholder-like token(s) found in project memory docs");

// 4. Secret scan across project memory + workspace + drafts/scratch/research
const scanMap = new Map();
for (const f of requiredFiles) if (contents[f]) scanMap.set(path.join(filesDir, f), contents[f]);
for (const name of ["SCRATCH.md", ".openclaw-setup-draft.md", "BOOTSTRAP.md", "PROJECTS.md"]) {
  const candidates = [path.join(filesDir, name), path.join(projectDir, name)];
  for (const p of candidates) if (fs.existsSync(p) && fs.statSync(p).isFile()) { const t = readSafe(p); if (t !== null) scanMap.set(p, t); break; }
}
if (workspaceFilesDir) {
  for (const name of ["AGENTS.md", "SOUL.md", "IDENTITY.md", "USER.md", "MEMORY.md", "BOOTSTRAP.md"]) {
    const p = path.join(workspaceFilesDir, name);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) { const t = readSafe(p); if (t !== null) scanMap.set(p, t); }
  }
}
let reportRoot = path.join(filesDir, "research");
if (fm && isNonEmptyString(fm.research_report_dir)) {
  const rr = resolveWithin(projectDir, String(fm.research_report_dir));
  if (rr.ok) reportRoot = path.join(filesDir, path.relative(projectDir, rr.abs));
}
if (fs.existsSync(reportRoot) && fs.statSync(reportRoot).isDirectory()) {
  const walk = (dir, depth) => {
    if (depth > 4) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p, depth + 1);
      else if (ent.isFile() && /\.(md|txt|json)$/i.test(ent.name)) { const t = readSafe(p); if (t !== null) scanMap.set(p, t); }
    }
  };
  walk(reportRoot, 0);
}
let secretHits = 0;
for (const [filePath, text] of scanMap.entries()) {
  for (const h of findSecretHits(text)) {
    secretHits++;
    fail("secret-scan", path.basename(filePath) + ":" + h.line + " matches " + h.pattern + " pattern", path.basename(filePath));
  }
}
if (secretHits === 0) pass("secret-scan", "No secret patterns found in scanned project/workspace/research files (" + scanMap.size + " files)");

// 5. Size warnings
for (const [f, limit] of [["AGENTS.md", 12288], ["TASKS.md", 12288], ["PROJECT.md", 32768], ["ARCHITECTURE.md", 32768], ["INFRASTRUCTURE.md", 32768], ["DECISIONS.md", 32768], ["DEPLOYMENT.md", 32768], ["TASKS-ARCHIVE.md", 32768]]) {
  const text = contents[f];
  if (text && Buffer.byteLength(text, "utf8") > limit) warn("size", f + " is larger than " + limit + " bytes (keep memory compact / archive)");
}

// 6. Verification dates + T-001/decision ID checks
if (contents["INFRASTRUCTURE.md"]) {
  const re = /(?:Zuletzt verifiziert|Last verified)[^\n]*?(\d{4}-\d{2}-\d{2})/gi;
  let m, found = 0, stale = 0, invalid = 0, future = 0;
  while ((m = re.exec(contents["INFRASTRUCTURE.md"])) !== null) {
    found++;
    if (!isValidDate(m[1])) { invalid++; continue; }
    const d = daysIntoPast(m[1]);
    if (d < 0) future++;
    else if (d > 30) stale++;
  }
  if (found === 0) warn("infrastructure-dates", "No 'Zuletzt verifiziert' dates found in INFRASTRUCTURE.md");
  else if (invalid > 0) fail("infrastructure-dates", invalid + " invalid verification date(s) in INFRASTRUCTURE.md");
  else if (future > 0) fail("infrastructure-dates", future + " verification date(s) in INFRASTRUCTURE.md are in the future");
  else if (stale > 0) warn("infrastructure-dates", stale + " verification date(s) in INFRASTRUCTURE.md are older than 30 days");
  else pass("infrastructure-dates", "INFRASTRUCTURE.md has valid, recent verification dates");
}
if (contents["DECISIONS.md"]) {
  const ids = [...contents["DECISIONS.md"].matchAll(/^#{2,3}\s+(D-\d+)\b/gm)].map(m => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) fail("decisions", "Duplicate decision IDs: " + [...new Set(dup)].join(", "));
  else if (ids.length === 0) warn("decisions", "No D-xxx decision entries found in DECISIONS.md");
  else pass("decisions", "Decision IDs present and unique (" + ids.length + ")");
}
if (contents["TASKS.md"] && !/[TB]-\d{3,}\b/.test(contents["TASKS.md"])) warn("tasks", "No T-/B-ID found in TASKS.md (expected T-001 audit etc.)");

// Release version history validation (CHANGE.md vs RELEASES.md)
function parseReleaseEntries(text, fileLabel) {
  const lines = String(text || "").split(/\r?\n/);
  const entries = [];
  let cur = null;
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    if (/^##\s+/.test(line)) {
      const h = line.replace(/^##\s+/, "").trim();
      if (/^\[?unreleased\]?$/i.test(h)) { cur = { version: null, date: null, heading: h, lines: [], line: idx + 1 }; entries.push(cur); continue; }
      const m = h.match(/^\[?v?(\d+\.\d+\.\d+)\]?(?:\s*[–-]\s*(.*))?$/);
      if (!m) { fail("versions", fileLabel + " invalid version heading at line " + (idx + 1) + ": " + h); cur = null; continue; }
      const dateText = m[2] ? m[2].trim() : "";
      const dm = dateText.match(/(\d{4}-\d{2}-\d{2})/);
      let date = dm ? dm[1] : null;
      if (date && !isValidDate(date)) fail("versions", fileLabel + " invalid release date for " + m[1] + ": " + date);
      cur = { version: m[1], date, heading: h, lines: [], line: idx + 1 };
      entries.push(cur);
    } else if (cur) cur.lines.push(line);
  }
  return entries;
}
const changeEntries = parseReleaseEntries(contents["CHANGE.md"], "CHANGE.md");
const releaseEntries = parseReleaseEntries(contents["RELEASES.md"], "RELEASES.md");
const changeReleased = changeEntries.filter(e => e.version !== null);
const releaseReleased = releaseEntries.filter(e => e.version !== null);
for (const [label, entries] of [["CHANGE.md", changeReleased], ["RELEASES.md", releaseReleased]]) {
  const seen = new Set();
  for (const e of entries) {
    if (seen.has(e.version)) fail("versions", label + " duplicate version entry: " + e.version);
    seen.add(e.version);
  }
  const sorted = entries.map(e => parseSemver(e.version));
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i - 1] && sorted[i] && cmpSemver(entries[i - 1].version, entries[i].version) < 0) {
      warn("versions", label + " versions are not ordered newest-first at " + entries[i].version);
    }
  }
}
const changeSet = new Set(changeReleased.map(e => e.version));
const releaseSet = new Set(releaseReleased.map(e => e.version));
for (const v of changeSet) if (!releaseSet.has(v)) fail("versions", "Version " + v + " exists in CHANGE.md but is missing in RELEASES.md");
for (const v of releaseSet) if (!changeSet.has(v)) fail("versions", "Version " + v + " exists in RELEASES.md but is missing in CHANGE.md");
if (changeReleased.length > 0 && releaseReleased.length > 0) {
  const topC = changeReleased[0].version;
  const topR = releaseReleased[0].version;
  if (topC !== topR) fail("versions", "Top released version differs: CHANGE.md=" + topC + " vs RELEASES.md=" + topR);
  else pass("versions", "Released versions consistent; top=" + topC);
} else if (changeReleased.length === 0 && releaseReleased.length === 0) {
  pass("versions", "No released versions yet (Unreleased/unpublished state accepted)");
} else {
  fail("versions", "Released versions present in only one of CHANGE.md/RELEASES.md");
}
const allowedStatus = ["unpublished", "prepared", "deployed", "rolled-back"];
for (const e of releaseEntries) {
  const block = e.lines.join("\n");
  const sm = block.match(/\*\*Status:\*\*\s*([^\n]+)/i);
  const rawStatus = sm ? sm[1].trim().toLowerCase().replace(/_/g, "-") : null;
  if (e.version === null) {
    if (rawStatus && rawStatus !== "unpublished") fail("versions", "Unreleased entry in RELEASES.md must have Status: unpublished (got " + rawStatus + ")");
    else if (!rawStatus) warn("versions", "Unreleased entry in RELEASES.md has no Status field");
  } else {
    if (!rawStatus) fail("versions", "RELEASES.md entry " + e.version + " is missing **Status:**");
    else if (!allowedStatus.includes(rawStatus)) fail("versions", "RELEASES.md entry " + e.version + " has invalid status: " + rawStatus);
    else if (rawStatus === "unpublished") fail("versions", "Released version " + e.version + " cannot have status unpublished");
    for (const [word, label] of [[/build/i, "Build"], [/test/i, "Tests"], [/deploy/i, "Deployment"], [/rollback/i, "Rollback"]]) {
      if (!word.test(block)) fail("versions", "RELEASES.md entry " + e.version + " is missing " + label + " information");
    }
  }
}
if (fm) {
  if (isNonEmptyString(fm.app_version)) {
    if (releaseReleased.length > 0 && releaseReleased[0].version !== fm.app_version) {
      fail("app-version", "app_version (" + fm.app_version + ") does not match top released version (" + releaseReleased[0].version + ")");
    } else if (releaseReleased.length === 0) {
      warn("app-version", "app_version is set (" + fm.app_version + ") but no released versions exist in release history");
    } else pass("app-version", "app_version matches release history (" + fm.app_version + ")");
  } else if (releaseReleased.length > 0) {
    warn("app-version", "Released versions exist but app_version is empty");
  }
  if (isNonEmptyString(fm.last_release) && releaseReleased.length > 0) {
    const topDate = releaseReleased[0].date;
    if (topDate && topDate !== fm.last_release) fail("app-version", "last_release (" + fm.last_release + ") does not match release history date (" + topDate + ")");
    else if (!topDate) warn("app-version", "Top RELEASES.md entry has no date to compare with last_release");
  }
  const pkgPath = path.join(projectDir, "package.json");
  if (fs.existsSync(pkgPath)) {
    let pkgVer = null;
    try { const pj = JSON.parse(fs.readFileSync(pkgPath, "utf8")); pkgVer = pj.version || null; } catch { warn("app-version", "package.json could not be parsed"); }
    if (pkgVer) {
      if (isNonEmptyString(fm.app_version) && String(fm.app_version) !== String(pkgVer)) fail("app-version", "app_version (" + fm.app_version + ") does not match package.json version (" + pkgVer + ")");
      else if (!isNonEmptyString(fm.app_version)) warn("app-version", "package.json has version " + pkgVer + " but app_version is empty");
    }
  }
}

// ID declaration checks (duplicates across active/archive, duplicate bug IDs)
if (contents["TASKS.md"]) {
  const decl = [];
  for (const [label, text] of [["TASKS.md", contents["TASKS.md"]], ["TASKS-ARCHIVE.md", contents["TASKS-ARCHIVE.md"] || ""]]) {
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*(?:[-*]\s*\[[ xX]\]\s+|#{2,4}\s+)(T-\d{3,})\b/);
      if (m) decl.push(m[1]);
    }
  }
  const dupT = decl.filter((id, i) => decl.indexOf(id) !== i);
  if (dupT.length) fail("ids", "Duplicate T-IDs across TASKS/archive: " + [...new Set(dupT)].join(", "));
  else if (decl.length) pass("ids", "T-IDs present and unique (" + decl.length + ")");
  const bugIds = [...contents["TASKS.md"].matchAll(/^\|\s*(B-\d{3,})\s*\|/gm)].map(m => m[1]);
  const dupB = bugIds.filter((id, i) => bugIds.indexOf(id) !== i);
  if (dupB.length) fail("ids", "Duplicate B-IDs in TASKS.md: " + [...new Set(dupB)].join(", "));
}

// 7. Optional workspace consistency checks
if (workspaceDir) {
  const wsDir = workspaceFilesDir || workspaceDir;
  const wf = path.join(wsDir, "AGENTS.md");
  if (!fs.existsSync(wf)) fail("workspace", "Workspace AGENTS.md not found: " + wf);
  else {
    const wt = fs.readFileSync(wf, "utf8");
    if (fm && fm.project_path && !wt.includes(String(fm.project_path))) fail("workspace", "Workspace AGENTS.md does not contain project_path (" + fm.project_path + ")");
    else pass("workspace", "Workspace AGENTS.md references project_path");
    if (fm && fm.project && isNonEmptyString(fm.project) && !wt.includes(String(fm.project))) fail("workspace", "Workspace AGENTS.md does not mention project name (" + fm.project + ")");
    const corePath = path.join(templateDir, "CORE-RULES.md");
    const coreText = readSafe(corePath);
    const coreSha = coreText ? sha256Text(coreText) : null;
    const coreBody = coreText ? coreText.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "").trim() : null;
    const blockMatch = wt.match(/<!-- OPENCLAW-START-CARD:START[^>]*core_sha256=([0-9a-f]+)[^>]*-->([\s\S]*?)<!-- OPENCLAW-START-CARD:END -->/);
    if (!blockMatch) fail("workspace", "Workspace AGENTS.md is missing generated start-card markers or core_sha256");
    else if (coreSha && blockMatch[1] !== coreSha) fail("workspace", "Workspace start card core_sha256 does not match CORE-RULES.md");
    else if (coreBody && blockMatch[2].trim() !== coreBody) fail("workspace", "Embedded CORE-RULES content does not match CORE-RULES.md (tampered or outdated)");
    else if (coreSha) pass("workspace", "Workspace start card embeds matching CORE-RULES content and hash");
    if (!wt.includes("# CORE-RULES")) fail("workspace", "Workspace AGENTS.md does not embed the full CORE-RULES content");
    if (!/Sitzungsstart|Startkarte|startup/i.test(wt)) warn("workspace", "Workspace AGENTS.md has no obvious start-card / startup-check section");
    if (!/MASTER-PROMPT\.md/i.test(wt)) warn("workspace", "Workspace AGENTS.md has no explicit reference to MASTER-PROMPT.md");
    const bootPath = path.join(wsDir, "BOOTSTRAP.md");
    if (fs.existsSync(bootPath)) {
      if (fm && fm.setup_complete === true) warn("workspace", "Workspace BOOTSTRAP.md is still present although setup_complete is true (remove after onboarding)");
      else pass("workspace", "Workspace BOOTSTRAP.md present (onboarding pending)");
    }
  }
}

const counts = { pass: 0, warn: 0, fail: 0 };
for (const r of results) counts[r.level]++;
const report = { ok: counts.fail === 0, project: projectDir, filesDir, workspace: workspaceDir, templateVersion, counts, results };

if (args.json) console.log(JSON.stringify(report, null, 2));
else {
  for (const r of results) {
    const tag = r.level === "pass" ? "OK" : r.level === "warn" ? "WARN" : "FAIL";
    console.log("[" + tag + "] " + r.check + ": " + r.message);
  }
  console.log("");
  console.log("Result: " + counts.pass + " OK, " + counts.warn + " WARN, " + counts.fail + " FAIL" + (counts.fail === 0 ? " - passed" : " - FAILED"));
}
process.exitCode = counts.fail > 0 ? 1 : 0;
