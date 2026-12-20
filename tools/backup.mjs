#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import process from "node:process";
import { parseFrontmatterStrict, findSecretHits, sha256File, isSafeRelativePath, resolveWithin } from "./lib/common.mjs";

const MEMORY_FILES = ["AGENTS.md", "PROJECT.md", "ARCHITECTURE.md", "INFRASTRUCTURE.md", "TASKS.md", "DECISIONS.md", "DEPLOYMENT.md", "TASKS-ARCHIVE.md", "SCRATCH.md", "CHANGE.md", "RELEASES.md"];
const OPTIONAL_FILES = ["PROJECTS.md", ".openclaw-setup-draft.md"];
const WORKSPACE_FILES = ["AGENTS.md", "SOUL.md", "IDENTITY.md", "USER.md", "MEMORY.md", "BOOTSTRAP.md"];
const SECRET_PAT = /(^|\/)\.env|(\.pem|\.key|\.p12|\.pfx|\.sqlite|\.db)$|^id_(rsa|ed25519|ecdsa)/i;

function usage() {
  console.log("Usage:");
  console.log("  node tools/backup.mjs --project <dir> --backup-root <dir> [--workspace <dir>] [--label <text>] [--pre-setup] [--extra <path>] [--json]");
  console.log("  node tools/backup.mjs --verify <backupDir> [--json]");
  console.log("  node tools/backup.mjs --restore-test <backupDir> [--json]");
  console.log("  node tools/backup.mjs --rollback-plan <backupDir> --project <dir> [--workspace <dir>] [--json]");
  console.log("  node tools/backup.mjs --rollback <backupDir> --project <dir> [--workspace <dir>] --yes [--json]");
}
function parseArgs(argv) {
  const a = { project: null, workspace: null, backupRoot: null, label: null, verify: null, restoreTest: null, rollbackPlan: null, rollback: null, yes: false, preSetup: false, extras: [], type: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === "--help" || x === "-h") a.help = true;
    else if (x === "--json") a.json = true;
    else if (x === "--yes") a.yes = true;
    else if (x === "--pre-setup") a.preSetup = true;
    else if (x === "--extra") { if (!argv[i + 1]) throw new Error("Missing value for --extra"); a.extras.push(argv[++i]); }
    else if (["--project", "--workspace", "--backup-root", "--label", "--verify", "--restore-test", "--rollback-plan", "--rollback", "--type"].includes(x)) {
      const key = x === "--backup-root" ? "backupRoot" : x === "--restore-test" ? "restoreTest" : x === "--rollback-plan" ? "rollbackPlan" : x === "--rollback" ? "rollback" : x.slice(2);
      if (!argv[i + 1]) throw new Error("Missing value for " + x);
      a[key] = argv[++i];
    } else throw new Error("Unknown argument: " + x);
  }
  return a;
}
function stamp() { return new Date().toISOString().replace(/[:.]/g, "-"); }
function shouldExclude(rel) {
  const parts = rel.split(/[\\/]/).map(s => s.toLowerCase());
  const base = parts[parts.length - 1] || "";
  if (parts.some(p => ["node_modules", ".git", "dist", "build", ".cache", "__pycache__", ".venv", "venv"].includes(p))) return true;
  if (base.startsWith(".env") || /\.(pem|key|p12|pfx|sqlite|db)$/i.test(base)) return true;
  if (/^id_(rsa|ed25519|ecdsa)/i.test(base)) return true;
  return false;
}
function walk(dir, baseDir, acc, depth = 0) {
  if (depth > 5) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.isSymbolicLink()) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, baseDir, acc, depth + 1);
    else if (ent.isFile()) acc.push({ src: p, rel: path.relative(baseDir, p) });
  }
}
function ensureDir(p, mode = 0o700) { fs.mkdirSync(p, { recursive: true, mode }); try { fs.chmodSync(p, mode); } catch {} }
function copySecure(src, dst) {
  ensureDir(path.dirname(dst), 0o700);
  fs.copyFileSync(src, dst);
  try { fs.chmodSync(dst, 0o600); } catch {}
}
function readProjectFrontmatter(projectDir) {
  const p = path.join(projectDir, "AGENTS.md");
  if (!fs.existsSync(p)) return { fm: null, error: null };
  const parsed = parseFrontmatterStrict(fs.readFileSync(p, "utf8"));
  if (parsed.errors.length || !parsed.data) return { fm: null, error: parsed.errors.join("; ") };
  return { fm: parsed.data, error: null };
}
function collect(projectDir, workspaceDir, fm, extras) {
  const out = [];
  const missingRequired = [];
  for (const name of MEMORY_FILES) {
    const p = path.join(projectDir, name);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) out.push({ src: p, rel: "project/" + name, required: true });
    else missingRequired.push(name);
  }
  for (const name of OPTIONAL_FILES) {
    const p = path.join(projectDir, name);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) out.push({ src: p, rel: "project/" + name, required: false });
  }
  let reportRel = "research";
  if (fm && typeof fm.research_report_dir === "string" && fm.research_report_dir.trim()) reportRel = fm.research_report_dir.trim();
  const rr = resolveWithin(projectDir, reportRel);
  if (rr.ok && fs.existsSync(rr.abs) && fs.statSync(rr.abs).isDirectory()) {
    const files = []; walk(rr.abs, projectDir, files);
    for (const f of files) out.push({ src: f.src, rel: "project/" + f.rel, required: false });
  }
  if (workspaceDir) {
    for (const name of WORKSPACE_FILES) {
      const p = path.join(workspaceDir, name);
      if (fs.existsSync(p) && fs.statSync(p).isFile()) out.push({ src: p, rel: "workspace/" + name, required: false });
    }
  }
  for (const ex of extras) {
    const r = resolveWithin(projectDir, ex);
    if (!r.ok) throw new Error("--extra escapes project: " + ex);
    if (!fs.existsSync(r.abs)) throw new Error("--extra not found: " + ex);
    const st = fs.statSync(r.abs);
    if (st.isDirectory()) {
      const files = []; walk(r.abs, projectDir, files);
      for (const f of files) out.push({ src: f.src, rel: "project/" + f.rel, required: false });
    } else if (st.isFile()) out.push({ src: r.abs, rel: "project/" + path.relative(projectDir, r.abs), required: false });
  }
  return { files: out, missingRequired, reportRel };
}

function doBackup(args) {
  if (!args.project) throw new Error("--project is required");
  const projectDir = path.resolve(args.project);
  const workspaceDir = args.workspace ? path.resolve(args.workspace) : null;
  const { fm, error } = readProjectFrontmatter(projectDir);
  if (error) throw new Error("Project AGENTS.md frontmatter invalid: " + error);
  const backupRoot = args.backupRoot ? path.resolve(args.backupRoot) : (fm && fm.backup_location ? path.resolve(projectDir, String(fm.backup_location)) : null);
  if (!backupRoot) throw new Error("No --backup-root and no backup_location in AGENTS.md (greenfield backup needs --backup-root)");
  ensureDir(backupRoot, 0o700);
  const label = args.label ? "-" + String(args.label).replace(/[^A-Za-z0-9_-]/g, "-") : "";
  let dest = path.join(backupRoot, "backup-" + stamp() + label);
  let n = 1; while (fs.existsSync(dest)) dest = path.join(backupRoot, "backup-" + stamp() + label + "-" + (++n));
  ensureDir(dest, 0o700);

  const collected = collect(projectDir, workspaceDir, fm, args.extras || []);
  const manifest = {
    manifest_version: 1,
    created_at: new Date().toISOString(),
    backup_type: args.type || (args.extras && args.extras.length ? "code+memory" : "memory"),
    project: projectDir,
    workspace: workspaceDir,
    research_dir: collected.reportRel,
    pre_setup: Boolean(args.preSetup),
    complete: true,
    files: [],
    missing_required: collected.missingRequired,
    skipped: []
  };
  const seen = new Set();
  for (const c of collected.files) {
    const rel = c.rel.split(path.sep).join("/");
    if (seen.has(rel)) continue;
    seen.add(rel);
    if (shouldExclude(rel)) { manifest.skipped.push({ path: rel, reason: "excluded-pattern", required: c.required }); if (c.required) manifest.complete = false; continue; }
    if (!fs.existsSync(c.src)) { manifest.skipped.push({ path: rel, reason: "missing-at-copy", required: c.required }); if (c.required) manifest.complete = false; continue; }
    const st = fs.statSync(c.src);
    if (st.size > 5 * 1024 * 1024) { manifest.skipped.push({ path: rel, reason: "too-large", required: c.required }); if (c.required) manifest.complete = false; continue; }
    let text = "";
    try { text = fs.readFileSync(c.src, "utf8"); } catch { manifest.skipped.push({ path: rel, reason: "read-error", required: c.required }); if (c.required) manifest.complete = false; continue; }
    if (findSecretHits(text).length > 0) { manifest.skipped.push({ path: rel, reason: "secret-pattern", required: c.required }); if (c.required) manifest.complete = false; continue; }
    const target = path.join(dest, rel);
    copySecure(c.src, target);
    manifest.files.push({ path: rel, sha256: sha256File(target), bytes: st.size, required: c.required });
  }
  if (manifest.missing_required.length > 0) manifest.complete = false;
  fs.writeFileSync(path.join(dest, "manifest.json"), JSON.stringify(manifest, null, 2), { mode: 0o600 });
  try { fs.chmodSync(path.join(dest, "manifest.json"), 0o600); } catch {}
  const fatalSkipped = manifest.skipped.some(s => s.required);
  const ok = fatalSkipped ? false : (args.preSetup ? true : manifest.complete);
  return { ok, complete: manifest.complete, preSetup: Boolean(args.preSetup), backupDir: dest, files: manifest.files.length, missingRequired: manifest.missing_required, skipped: manifest.skipped, manifest };
}

function verifyBackup(backupDir) {
  const dir = path.resolve(backupDir);
  const mf = path.join(dir, "manifest.json");
  if (!fs.existsSync(mf)) return { ok: false, errors: ["manifest.json missing in " + dir] };
  let manifest;
  try { manifest = JSON.parse(fs.readFileSync(mf, "utf8")); } catch (e) { return { ok: false, errors: ["manifest.json invalid: " + e.message] }; }
  const errors = [];
  if (manifest.manifest_version !== 1) errors.push("unsupported/missing manifest_version");
  if (!Array.isArray(manifest.files) || manifest.files.length === 0) errors.push("manifest has no files");
  const paths = new Set();
  for (const f of manifest.files || []) {
    if (!f || !isSafeRelativePath(f.path)) { errors.push("unsafe manifest path: " + (f && f.path)); continue; }
    if (paths.has(f.path)) errors.push("duplicate manifest path: " + f.path);
    paths.add(f.path);
    const p = path.join(dir, f.path);
    if (!fs.existsSync(p)) { errors.push("missing: " + f.path); continue; }
    const lst = fs.lstatSync(p);
    if (!lst.isFile() || lst.isSymbolicLink()) { errors.push("not a regular file: " + f.path); continue; }
    if (typeof f.bytes === "number" && lst.size !== f.bytes) errors.push("size mismatch: " + f.path);
    if (sha256File(p) !== f.sha256) errors.push("hash mismatch: " + f.path);
  }
  return { ok: errors.length === 0, backupDir: dir, files: (manifest.files || []).length, manifestComplete: Boolean(manifest.complete), errors };
}
function restoreTest(backupDir) {
  const v = verifyBackup(backupDir);
  if (!v.ok) return { ok: false, stage: "verify", errors: v.errors };
  const dir = path.resolve(backupDir);
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-restore-test-"));
  const errors = [];
  try {
    for (const f of manifest.files || []) {
      const src = path.join(dir, f.path);
      const dst = path.join(tmp, f.path);
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(src, dst);
      if (sha256File(dst) !== f.sha256) errors.push("restored hash mismatch: " + f.path);
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  return { ok: errors.length === 0, stage: "restore-test", files: (manifest.files || []).length, errors };
}
function rollbackOperations(backupDir, projectDir, workspaceDir) {
  const dir = path.resolve(backupDir);
  const v = verifyBackup(dir);
  if (!v.ok) throw new Error("backup verification failed: " + v.errors.join("; "));
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
  const ops = [];
  for (const f of manifest.files) {
    if (!f.path.startsWith("project/") && !f.path.startsWith("workspace/")) continue;
    if (f.path.startsWith("workspace/") && !workspaceDir) continue;
    const baseDir = f.path.startsWith("project/") ? path.resolve(projectDir) : path.resolve(workspaceDir);
    const rel = f.path.replace(/^(project|workspace)\//, "");
    const target = path.join(baseDir, rel);
    if (!isSafeRelativePath(rel) || !path.resolve(target).startsWith(baseDir + path.sep)) throw new Error("unsafe rollback target: " + f.path);
    const exists = fs.existsSync(target);
    const same = exists && fs.statSync(target).isFile() && sha256File(target) === f.sha256;
    ops.push({ backupFile: path.join(dir, f.path), target, action: !exists ? "create" : same ? "unchanged" : "overwrite-conflict", sha256: f.sha256 });
  }
  return ops;
}
function rollbackApply(ops) {
  const errors = [];
  for (const op of ops) {
    if (op.action === "unchanged") continue;
    try {
      ensureDir(path.dirname(op.target), 0o700);
      const tmp = op.target + ".rollback-tmp-" + process.pid;
      fs.copyFileSync(op.backupFile, tmp);
      fs.chmodSync(tmp, 0o600);
      fs.renameSync(tmp, op.target);
    } catch (e) { errors.push(op.target + ": " + e.message); }
  }
  return errors;
}

const args = parseArgs(process.argv.slice(2));
if (args.help) { usage(); process.exit(0); }
try {
  let result;
  if (args.verify) result = verifyBackup(args.verify);
  else if (args.restoreTest) result = restoreTest(args.restoreTest);
  else if (args.rollbackPlan) { if (!args.project) throw new Error("--project required"); const ops = rollbackOperations(args.rollbackPlan, args.project, args.workspace); result = { ok: true, plan: true, ops }; }
  else if (args.rollback) {
    if (!args.project) throw new Error("--project required");
    const ops = rollbackOperations(args.rollback, args.project, args.workspace);
    if (!args.yes) { result = { ok: false, error: "Rollback requires --yes (explicit consent)" , ops }; }
    else { const errors = rollbackApply(ops); result = { ok: errors.length === 0, rolledBack: true, ops: ops.length, errors }; }
  } else result = doBackup(args);
  if (args.json) console.log(JSON.stringify(result, null, 2));
  else {
    if (result.backupDir && result.files !== undefined && !result.stage) console.log("Backup created: " + result.backupDir + " (" + result.files + " files, complete=" + result.complete + ", missing=" + (result.missingRequired || []).length + ", skipped=" + (result.skipped || []).length + ")");
    else if (result.ops) console.log((result.ok ? "OK" : "FAILED") + ": rollback " + (result.plan ? "plan" : "applied") + " (" + result.ops.length + " entries)");
    else console.log(result.ok ? "OK: " + (result.stage || "operation") + " (" + result.files + " files)" : "FAILED: " + (result.error || (result.errors || []).join("; ")));
  }
  process.exitCode = result.ok ? 0 : 1;
} catch (e) { console.error("ERROR: " + e.message); process.exitCode = 1; }
