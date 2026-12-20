#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const linter = path.join(scriptDir, "check-memory.mjs");
const backupTool = path.join(scriptDir, "backup.mjs");

function usage() {
  console.log("Usage:");
  console.log("  node tools/setup-commit.mjs --project <dir> --workspace <dir> --staging <dir> --workspace-staging <dir> --backup-root <dir> [--label pre-setup] [--dry-run] [--json]");
  console.log("  node tools/setup-commit.mjs --rollback --project <dir> [--json]");
  console.log("Transactional commit: lock, validate staging, backup, journal, atomic writes, final validation, rollback on error.");
}
function parseArgs(argv) {
  const a = { project: null, workspace: null, staging: null, workspaceStaging: null, backupRoot: null, label: "pre-setup", dryRun: false, json: false, rollback: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === "--help" || x === "-h") a.help = true;
    else if (x === "--json") a.json = true;
    else if (x === "--dry-run") a.dryRun = true;
    else if (x === "--rollback") a.rollback = true;
    else if (["--project", "--workspace", "--staging", "--workspace-staging", "--backup-root", "--label"].includes(x)) { if (!argv[i + 1]) throw new Error("Missing value for " + x); const k = x.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase()); a[k] = argv[++i]; }
    else throw new Error("Unknown argument: " + x);
  }
  return a;
}
function stamp() { return new Date().toISOString().replace(/[:.]/g, "-"); }
function walkFiles(dir, baseDir, out, depth = 0) {
  if (depth > 5) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.isSymbolicLink()) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(p, baseDir, out, depth + 1);
    else if (ent.isFile()) out.push(path.relative(baseDir, p));
  }
}
function atomicWrite(target, src) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const tmp = target + ".tmp-" + process.pid;
  fs.copyFileSync(src, tmp);
  try { fs.chmodSync(tmp, 0o600); } catch {}
  fs.renameSync(tmp, target);
}
function removeIfEmpty(dir) { try { if (fs.readdirSync(dir).length === 0) fs.rmdirSync(dir); } catch {} }
function acquireLock(projectDir) {
  const lock = path.join(projectDir, ".openclaw-setup.lock");
  try {
    const fd = fs.openSync(lock, "wx", 0o600);
    fs.writeFileSync(fd, JSON.stringify({ pid: process.pid, created_at: new Date().toISOString() }));
    fs.closeSync(fd);
    return lock;
  } catch (e) { throw new Error("Setup lock already exists (concurrent setup?): " + lock); }
}
function rollbackEntries(projectDir, journal, backupDir) {
  const errors = [];
  for (const ent of journal.entries) {
    try {
      const target = ent.target;
      if (ent.existed) {
        const bak = ent.backupPath;
        if (!bak || !fs.existsSync(bak)) { errors.push("backup missing for " + target); continue; }
        atomicWrite(target, bak);
      } else if (fs.existsSync(target)) {
        fs.rmSync(target, { force: true });
        removeIfEmpty(path.dirname(target));
      }
    } catch (e) { errors.push(target + ": " + e.message); }
  }
  return errors;
}
function runNode(script, args) {
  const r = spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
  return { code: r.status, out: (r.stdout || "") + (r.stderr || ""), json: (() => { try { return JSON.parse(r.stdout || ""); } catch { return null; } })() };
}
function setWorkspaceSetupCompleteTrue(workspaceDir) {
  const p = path.join(workspaceDir, "AGENTS.md");
  if (!fs.existsSync(p)) return;
  let t = fs.readFileSync(p, "utf8");
  if (!t.includes("setup_complete: false")) return;
  t = t.replace(/setup_complete:\s*false/g, "setup_complete: true");
  const tmp = p + ".tmp-" + process.pid; fs.writeFileSync(tmp, t, { mode: 0o600 }); fs.renameSync(tmp, p);
}
function setSetupCompleteTrue(projectDir) {
  const p = path.join(projectDir, "AGENTS.md");
  let t = fs.readFileSync(p, "utf8");
  if (/^setup_complete:\s*true$/m.test(t)) return;
  t = t.replace(/^setup_complete:\s*false\s*$/m, "setup_complete: true");
  const tmp = p + ".tmp-" + process.pid; fs.writeFileSync(tmp, t, { mode: 0o600 }); fs.renameSync(tmp, p);
}
const args = parseArgs(process.argv.slice(2));
if (args.help) { usage(); process.exit(0); }
const journalPath = args.project ? path.join(path.resolve(args.project), ".openclaw-setup-journal.json") : null;
let acquiredLock = null;

try {
  if (args.rollback) {
    if (!args.project) throw new Error("--project required");
    if (!fs.existsSync(journalPath)) throw new Error("No setup journal found: " + journalPath);
    const j = JSON.parse(fs.readFileSync(journalPath, "utf8"));
    const errors = rollbackEntries(path.resolve(args.project), j, j.backupDir);
    j.status = "rolled_back"; j.rolled_back_at = new Date().toISOString();
    fs.writeFileSync(journalPath, JSON.stringify(j, null, 2), { mode: 0o600 });
    const res = { ok: errors.length === 0, rolledBack: true, errors };
    console.log(args.json ? JSON.stringify(res, null, 2) : (res.ok ? "Rollback OK" : "Rollback errors: " + errors.join("; ")));
    process.exitCode = res.ok ? 0 : 1;
  } else {
    for (const k of ["project", "workspace", "staging", "workspaceStaging", "backupRoot"]) if (!args[k]) throw new Error("--" + k.replace(/[A-Z]/g, m => "-" + m.toLowerCase()) + " required");
    const projectDir = path.resolve(args.project);
    const workspaceDir = path.resolve(args.workspace);
    const stagingDir = path.resolve(args.staging);
    const wsStagingDir = path.resolve(args.workspaceStaging);
    const backupRoot = path.resolve(args.backupRoot);
    if (projectDir === workspaceDir) throw new Error("project and workspace directories must differ");
    if (!fs.existsSync(stagingDir) || !fs.statSync(stagingDir).isDirectory()) throw new Error("staging dir missing: " + stagingDir);
    if (!fs.existsSync(wsStagingDir) || !fs.statSync(wsStagingDir).isDirectory()) throw new Error("workspace staging dir missing: " + wsStagingDir);
    // Validate staging (project + workspace staging) BEFORE any lock/journal mutation and also in dry-run
    const check = runNode(linter, ["--project", projectDir, "--files-dir", stagingDir, "--workspace", workspaceDir, "--workspace-files-dir", wsStagingDir]);
    if (check.code !== 0) throw new Error("Staging validation failed:\n" + check.out.split("\n").filter(l => /FAIL|Result:/.test(l)).join("\n"));

    // Build commit plan
    const pFiles = []; walkFiles(stagingDir, stagingDir, pFiles);
    const wFiles = []; walkFiles(wsStagingDir, wsStagingDir, wFiles);
    const plan = [];
    for (const rel of pFiles) plan.push({ source: path.join(stagingDir, rel), target: path.join(projectDir, rel), prefix: "project" });
    for (const rel of wFiles) plan.push({ source: path.join(wsStagingDir, rel), target: path.join(workspaceDir, rel), prefix: "workspace" });
    if (plan.length === 0) throw new Error("No files found in staging");

    if (args.dryRun) {
      const res = { ok: true, dryRun: true, plan: plan.map(p => ({ target: p.target, exists: fs.existsSync(p.target) })) };
      console.log(args.json ? JSON.stringify(res, null, 2) : "Dry-run commit plan:\n" + res.plan.map(p => (p.exists ? "update " : "create ") + p.target).join("\n"));
      process.exitCode = 0;
    } else {
      acquiredLock = acquireLock(projectDir);

      // Recover incomplete journal from a previous crashed run (only in real commit mode)
      if (fs.existsSync(journalPath)) {
        const prev = JSON.parse(fs.readFileSync(journalPath, "utf8"));
        if (prev.status === "in_progress") {
          console.error("Incomplete setup transaction detected; rolling back previous partial commit first.");
          const errs = rollbackEntries(projectDir, prev, prev.backupDir || backupRoot);
          if (errs.length) throw new Error("previous rollback failed: " + errs.join("; "));
          prev.status = "rolled_back"; prev.rolled_back_at = new Date().toISOString();
          fs.writeFileSync(journalPath, JSON.stringify(prev, null, 2), { mode: 0o600 });
        }
      }
      // Backup existing state (greenfield-safe)
      const b = runNode(backupTool, ["--project", projectDir, "--workspace", workspaceDir, "--backup-root", backupRoot, "--label", args.label, "--pre-setup", "--json"]);
      if (b.code !== 0 || !b.json || !b.json.backupDir) throw new Error("Pre-commit backup failed: " + b.out);
      const backupDir = b.json.backupDir;
      const entries = plan.map(p => {
        const relPrefixed = p.prefix + "/" + path.relative(p.prefix === "project" ? projectDir : workspaceDir, p.target).split(path.sep).join("/");
        const bak = path.join(backupDir, relPrefixed);
        return { target: p.target, source: p.source, existed: fs.existsSync(p.target), backupPath: fs.existsSync(bak) ? bak : null };
      });
      const unsafe = entries.filter(e => e.existed && (!e.backupPath || !fs.existsSync(e.backupPath)));
      if (unsafe.length > 0) {
        throw new Error("Refusing to overwrite existing file(s) not covered by backup manifest: " + unsafe.map(e => e.target).join(", "));
      }
      const journal = { journal_version: 1, started_at: new Date().toISOString(), project: projectDir, workspace: workspaceDir, backupDir, status: "in_progress", entries };
      fs.writeFileSync(journalPath, JSON.stringify(journal, null, 2), { mode: 0o600 });
      try {
        for (const e of entries) atomicWrite(e.target, e.source);
        setSetupCompleteTrue(projectDir);
        setWorkspaceSetupCompleteTrue(workspaceDir);
        const finalCheck = runNode(linter, ["--project", projectDir, "--workspace", workspaceDir]);
        if (finalCheck.code !== 0) throw new Error("Final validation failed:\n" + finalCheck.out.split("\n").filter(l => /FAIL|Result:/.test(l)).join("\n"));
        journal.status = "committed"; journal.committed_at = new Date().toISOString();
        fs.writeFileSync(journalPath, JSON.stringify(journal, null, 2), { mode: 0o600 });
        try { fs.rmSync(stagingDir, { recursive: true, force: true }); } catch {}
        try { fs.rmSync(wsStagingDir, { recursive: true, force: true }); } catch {}
        const res = { ok: true, committed: true, backupDir, files: entries.length };
        console.log(args.json ? JSON.stringify(res, null, 2) : "Setup commit OK: " + entries.length + " files; backup " + backupDir);
        process.exitCode = 0;
      } catch (e) {
        const errs = rollbackEntries(projectDir, journal, backupDir);
        journal.status = errs.length ? "rollback_failed" : "rolled_back"; journal.error = e.message; journal.rolled_back_at = new Date().toISOString();
        fs.writeFileSync(journalPath, JSON.stringify(journal, null, 2), { mode: 0o600 });
        throw new Error(e.message + (errs.length ? " | rollback errors: " + errs.join("; ") : " | rolled back"));
      }
    }
  }
  if (acquiredLock) { try { fs.unlinkSync(acquiredLock); } catch {} acquiredLock = null; }
} catch (e) {
  if (acquiredLock) { try { fs.unlinkSync(acquiredLock); } catch {} acquiredLock = null; }
  console.error("ERROR: " + e.message);
  process.exitCode = 1;
}
