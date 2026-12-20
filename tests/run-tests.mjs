#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const pkg = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const linter = path.join(pkg, "tools", "check-memory.mjs");
const backupTool = path.join(pkg, "tools", "backup.mjs");
const renderTool = path.join(pkg, "tools", "render-startcard.mjs");
const auditTool = path.join(pkg, "tools", "audit-runtime.mjs");
const commitTool = path.join(pkg, "tools", "setup-commit.mjs");

const master = fs.readFileSync(path.join(pkg, "MASTER-PROMPT.md"), "utf8");
const versionMatch = master.match(/template_version:\s*([^\s]+)/);
const templateVersion = versionMatch ? versionMatch[1].trim() : "0.0.0";
const today = new Date().toISOString().slice(0, 10);

let passCount = 0;
let failCount = 0;
const failures = [];

function check(name, cond, detail) {
  if (cond) { passCount++; console.log("PASS " + name); }
  else { failCount++; failures.push(name + (detail ? ": " + detail : "")); console.log("FAIL " + name + (detail ? " - " + detail : "")); }
}
function run(args, opts = {}) {
  const res = spawnSync(process.execPath, args, { encoding: "utf8", ...opts });
  return { code: res.status, out: (res.stdout || "") + (res.stderr || "") };
}
function makeFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-pack-test-"));
  const project = path.join(root, "project");
  const workspace = path.join(root, "workspace");
  const backup = path.join(root, "backup");
  fs.mkdirSync(path.join(project, "research"), { recursive: true });
  fs.mkdirSync(workspace, { recursive: true });
  fs.mkdirSync(backup, { recursive: true });
  const agents = [
    "---",
    "project: \"Testprojekt\"",
    "project_path: \"" + project + "\"",
    "template_version: \"" + templateVersion + "\"",
    "setup_complete: true",
    "setup_date: \"" + today + "\"",
    "app_version: \"1.0.0\"",
    "versioning_scheme: \"semver\"",
    "last_release: \"" + today + "\"",
    "release_channel: \"stable\"",
    "version_control: \"git\"",
    "backup_location: \"" + backup + "\"",
    "docs_language: \"de\"",
    "learning_loop: true",
    "learning_skill_mode: \"auto\"",
    "learning_review_mode: \"propose\"",
    "learning_review_interval: \"weekly\"",
    "research_enabled: true",
    "research_default_depth: \"brief\"",
    "research_report_dir: \"research\"",
    "research_language: \"de\"",
    "research_watch_interval: \"off\"",
    "subagents_mode: \"read-only\"",
    "subagent_max_workers: 2",
    "subagent_max_readonly: 2",
    "subagent_max_depth: 1",
    "subagent_timeout_scout_s: 900",
    "subagent_timeout_reviewer_s: 900",
    "subagent_timeout_worker_s: 1800",
    "subagent_timeout_tester_s: 1200",
    "subagent_timeout_max_s: 3600",
    "build_command: \"n/a\"",
    "test_command: \"n/a\"",
    "lint_command: \"n/a\"",
    "deploy_command: \"n/a\"",
    "approval_required: true",
    "last_memory_lint: \"" + today + "\"",
    "---",
    "# AGENTS.md – Testprojekt",
    "",
    "## Projekt",
    "Testprojekt für den Linter mit ausreichend Inhalt und Struktur.",
    "",
    "## Systeme und Rollen",
    "Entwicklungssystem: lokal. Testsysteme: keine.",
    "",
    "## Build und Test",
    "Build- und Testbefehle sind hier dokumentiert (n/a für Fixture).",
    "",
    "## Arbeitsregeln",
    "Quellcode nur auf dem Entwicklungssystem; keine Geheimnisse; Freigaben beachten; Kernregeln gelten.",
    "",
    "## Startregeln",
    "Startkarte, AGENTS.md und TASKS.md zuerst lesen; danach gezielt arbeiten.",
    ""
  ].join("\n");
  const files = {
    "AGENTS.md": agents,
    "PROJECT.md": "# PROJECT.md – Testprojekt\n\n## Ziel\nZiel und Beschreibung des Testprojekts mit ausreichend Inhalt.\n\n## Technologien\nNode.js und Markdown für Tests.\n",
    "ARCHITECTURE.md": "# ARCHITECTURE.md – Testprojekt\n\n## Module\nTestmodul A und Modul B mit klarer Verantwortung.\n\n## Datenfluss\nEingabe wird verarbeitet und ausgegeben.\n",
    "INFRASTRUCTURE.md": "# INFRASTRUCTURE.md – Testprojekt\n\n## Systeme\n- **Zuletzt verifiziert:** " + today + "\n",
    "TASKS.md": "# TASKS.md – Testprojekt\n\n## OFFENE AUFGABEN\n- [ ] T-001 – Projekt-Audit durchführen und Build-Befehle verifizieren.\n\n## BEKANNTE BUGS\nKeine bekannt.\n",
    "DECISIONS.md": "# DECISIONS.md – Testprojekt\n\n## D-001 – Testentscheidung\n- **Datum:** " + today + "\n- **Status:** accepted\n- **Entscheidung:** Testentscheidung mit ausreichend Text für den Linter.\n",
    "DEPLOYMENT.md": "# DEPLOYMENT.md – Testprojekt\n\n## Build\n- **Befehl:** n/a\n\n## Release\nManuell, keine Produktion.\n",
    "TASKS-ARCHIVE.md": "# TASKS-ARCHIVE.md – Testprojekt\n\nArchiv ist derzeit leer.\n",
    "SCRATCH.md": "# SCRATCH.md – Temporäre Arbeitsnotizen\n\nNur temporäre Notizen, nach Abschluss leeren.\n",
    "CHANGE.md": "# CHANGE.md – Testprojekt\n\n## [1.0.0] – " + today + "\n\n### Added\n- Testfunktion.\n\n### Fixed\n- Kein Fehler.\n",
    "RELEASES.md": "# RELEASES.md – Testprojekt\n\n## [1.0.0] – " + today + "\n\n- **Status:** deployed\n- **Build:** n/a\n- **Tests:** n/a, Exit 0\n- **Deployment:** Testumgebung\n- **Rollback:** n/a\n"
  };
  for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(project, name), content);
  const rr = run([renderTool, "--project", project, "--workspace", workspace, "--template", pkg, "--force"]);
  if (rr.code !== 0) throw new Error("fixture render-startcard failed: " + rr.out);
  return { root, project, workspace, backup, agents, files };
}
function runLinter(fx, extra = []) {
  return run([linter, "--project", fx.project, "--workspace", fx.workspace, ...extra]);
}
function prepareStaging(fx, { renderExisting = true } = {}) {
  const staging = path.join(fx.root, "staging");
  const wsStaging = path.join(fx.root, "ws-staging");
  fs.mkdirSync(staging, { recursive: true });
  fs.mkdirSync(wsStaging, { recursive: true });
  for (const name of fs.readdirSync(fx.project)) {
    if (name.endsWith(".md")) fs.copyFileSync(path.join(fx.project, name), path.join(staging, name));
  }
  const stAgents = fs.readFileSync(path.join(staging, "AGENTS.md"), "utf8").replace("setup_complete: true", "setup_complete: false");
  fs.writeFileSync(path.join(staging, "AGENTS.md"), stAgents);
  const args = [renderTool, "--project", fx.project, "--project-agents", path.join(staging, "AGENTS.md"), "--workspace", fx.workspace, "--out", path.join(wsStaging, "AGENTS.md"), "--template", pkg, "--force"];
  if (renderExisting && fs.existsSync(path.join(fx.workspace, "AGENTS.md"))) args.push("--existing", path.join(fx.workspace, "AGENTS.md"));
  const rr = run(args);
  if (rr.code !== 0) throw new Error("prepareStaging render failed: " + rr.out);
  return { staging, wsStaging };
}

// 1 valid
{
  const fx = makeFixture();
  const r = runLinter(fx);
  check("valid fixture passes", r.code === 0 && /0 FAIL/.test(r.out), r.out.split("\n").filter(l => /FAIL/.test(l)).join(" | "));
  fs.rmSync(fx.root, { recursive: true, force: true });
}

// Negative linter cases
const negativeCases = [
  ["invalid yaml syntax fails", fx => fx.agents.replace("project: \"Testprojekt\"", "project: \"Testprojekt\"\n: broken")],
  ["duplicate frontmatter key fails", fx => fx.agents.replace("project: \"Testprojekt\"", "project: \"Testprojekt\"\nproject: \"Other\"")],
  ["invalid template_version fails", fx => fx.agents.replace("template_version: \"" + templateVersion + "\"", "template_version: \"abc\"")],
  ["four workers with zero readonly fails", fx => fx.agents.replace("subagent_max_workers: 2", "subagent_max_workers: 4").replace("subagent_max_readonly: 2", "subagent_max_readonly: 0")],
  ["three readonly fails", fx => fx.agents.replace("subagent_max_readonly: 2", "subagent_max_readonly: 3")],
  ["none with two workers fails", fx => fx.agents.replace("version_control: \"git\"", "version_control: \"none\"")],
  ["timeout max 9999 fails", fx => fx.agents.replace("subagent_timeout_max_s: 3600", "subagent_timeout_max_s: 9999")],
  ["future last_memory_lint fails", fx => fx.agents.replace("last_memory_lint: \"" + today + "\"", "last_memory_lint: \"2099-01-01\"")],
  ["invalid calendar setup_date fails", fx => fx.agents.replace("setup_date: \"" + today + "\"", "setup_date: \"2026-02-31\"")],
  ["wrong existing project_path fails", fx => fx.agents.replace("project_path: \"" + fx.project + "\"", "project_path: \"" + fx.workspace + "\"")],
  ["unknown frontmatter key fails", fx => fx.agents.replace("approval_required: true", "approval_required: true\nunknown_key: value")],
  ["frontmatter placeholder fails", fx => fx.agents.replace("project: \"Testprojekt\"", "project: \"<Projektname>\"")],
  ["research invalid depth fails", fx => fx.agents.replace("research_default_depth: \"brief\"", "research_default_depth: \"invalid\"")],
  ["invalid release version heading fails", fx => { const p = path.join(fx.project, "CHANGE.md"); fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace("## [1.0.0]", "## [1.0]")); }],
  ["duplicate release version fails", fx => { fs.appendFileSync(path.join(fx.project, "CHANGE.md"), "\n## [1.0.0] – " + today + "\n\n### Added\n- Dup\n"); }],
  ["missing counterpart release entry fails", fx => { const p = path.join(fx.project, "RELEASES.md"); fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace("## [1.0.0]", "## [1.1.0]")); }],
  ["invalid release status fails", fx => { const p = path.join(fx.project, "RELEASES.md"); fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace("**Status:** deployed", "**Status:** weird")); }],
  ["app_version mismatch fails", fx => fx.agents.replace('app_version: "1.0.0"', 'app_version: "1.0.1"')],
  ["package.json version mismatch fails", fx => { fs.writeFileSync(path.join(fx.project, "package.json"), JSON.stringify({ name: "x", version: "2.0.0" })); }],
  ["invalid yaml flow syntax fails", fx => fx.agents.replace("build_command: \"n/a\"", "build_command: [unterminated")],
  ["custom research dir secret is detected", fx => { fs.mkdirSync(path.join(fx.project, "market"), { recursive: true }); fs.writeFileSync(path.join(fx.project, "market", "report.md"), "# Report\nsk-abcdefghijklmnopqrstuvwxyz123456\n"); return fx.agents.replace("research_report_dir: \"research\"", "research_report_dir: \"market\""); }],
  ["start card with keywords only fails", fx => { fs.writeFileSync(path.join(fx.workspace, "AGENTS.md"), "# AGENTS\nName: Testprojekt\nPfad: " + fx.project + "\nKernregeln CORE-RULES MASTER-PROMPT.md Sitzungsstart-Check\n"); }],
  ["one-char file fails", fx => { fs.writeFileSync(path.join(fx.project, "PROJECT.md"), "x"); }],
  ["missing required file fails", fx => { fs.rmSync(path.join(fx.project, "DEPLOYMENT.md")); }],
  ["secret in research report fails", fx => { fs.writeFileSync(path.join(fx.project, "research", "report.md"), "# Report\nsk-abcdefghijklmnopqrstuvwxyz123456\n"); }],
  ["secret in workspace AGENTS fails", fx => { fs.appendFileSync(path.join(fx.workspace, "AGENTS.md"), "\napi_key=1234567890abcdef\n"); }],
  ["workspace missing core rules fails", fx => { fs.writeFileSync(path.join(fx.workspace, "AGENTS.md"), "# Startkarte\n- Projektpfad: " + fx.project + "\n"); }]
];
for (const [name, mutate] of negativeCases) {
  const fx = makeFixture();
  const newAgents = mutate(fx);
  if (typeof newAgents === "string") fs.writeFileSync(path.join(fx.project, "AGENTS.md"), newAgents);
  const r = runLinter(fx);
  check(name, r.code !== 0, "exit=" + r.code + " :: " + r.out.split("\n").filter(l => /FAIL/.test(l)).join(" | "));
  fs.rmSync(fx.root, { recursive: true, force: true });
}

// Staging mode works
{
  const fx = makeFixture();
  const staging = path.join(fx.root, "staging");
  fs.mkdirSync(staging);
  for (const name of fs.readdirSync(fx.project)) {
    if (name.endsWith(".md")) fs.copyFileSync(path.join(fx.project, name), path.join(staging, name));
  }
  const r = run([linter, "--project", fx.project, "--files-dir", staging, "--workspace", fx.workspace]);
  check("staging files-dir validation passes", r.code === 0, r.out.split("\n").filter(l => /FAIL/.test(l)).join(" | "));
  fs.rmSync(fx.root, { recursive: true, force: true });
}

// Backup tool + manifest + restore test
{
  const fx = makeFixture();
  const b = run([backupTool, "--project", fx.project, "--workspace", fx.workspace, "--backup-root", fx.backup, "--label", "test", "--json"]);
  let parsed = null;
  try { parsed = JSON.parse(b.out); } catch {}
  check("backup tool creates manifest", b.code === 0 && parsed && parsed.ok && parsed.files >= 8, b.out.slice(0, 300));
  if (parsed && parsed.backupDir) {
    const v = run([backupTool, "--verify", parsed.backupDir, "--json"]);
    check("backup verify passes", v.code === 0, v.out.slice(0, 200));
    const r = run([backupTool, "--restore-test", parsed.backupDir, "--json"]);
    check("backup restore-test passes", r.code === 0, r.out.slice(0, 200));
  } else { check("backup verify passes", false, "no backupDir"); check("backup restore-test passes", false, "no backupDir"); }
  fs.rmSync(fx.root, { recursive: true, force: true });
}

// Render start card
{
  const fx = makeFixture();
  const r = run([renderTool, "--project", fx.project, "--workspace", fx.workspace, "--template", pkg, "--force"]);
  const out = fs.readFileSync(path.join(fx.workspace, "AGENTS.md"), "utf8");
  check("render-startcard fills project name/path/version", r.code === 0 && out.includes("Testprojekt") && out.includes(fx.project) && out.includes(templateVersion), out.slice(0, 200));
  fs.rmSync(fx.root, { recursive: true, force: true });
}

// Backup greenfield without project AGENTS.md
{
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-backup-test-"));
  const project = path.join(root, "project"); const workspace = path.join(root, "workspace"); const backup = path.join(root, "backup");
  fs.mkdirSync(project); fs.mkdirSync(workspace); fs.mkdirSync(backup);
  fs.writeFileSync(path.join(workspace, "AGENTS.md"), "# Workspace\n");
  const b = run([backupTool, "--project", project, "--workspace", workspace, "--backup-root", backup, "--pre-setup", "--label", "greenfield", "--json"]);
  let parsed = null; try { parsed = JSON.parse(b.out); } catch {}
  check("greenfield backup without AGENTS.md succeeds", b.code === 0 && parsed && parsed.preSetup === true && parsed.complete === false && parsed.missingRequired.length >= 10 && parsed.missingRequired.includes("CHANGE.md") && parsed.missingRequired.includes("RELEASES.md"), b.out.slice(0, 300));
  if (parsed && parsed.backupDir) {
    const st = fs.statSync(path.join(parsed.backupDir, "workspace", "AGENTS.md"));
    check("backup copied files are chmod 0600", (st.mode & 0o777) === 0o600, "mode=" + (st.mode & 0o777).toString(8));
  } else check("backup copied files are chmod 0600", false, "no backupDir");
  fs.rmSync(root, { recursive: true, force: true });
}

// Backup verify rejects unsafe manifest paths
{
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-backup-bad-"));
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(path.join(root, "manifest.json"), JSON.stringify({ manifest_version: 1, files: [{ path: "../evil", sha256: "x", bytes: 1 }] }));
  const v = run([backupTool, "--verify", root, "--json"]);
  check("backup verify rejects unsafe manifest path", v.code !== 0 && /unsafe manifest path/i.test(v.out), v.out.slice(0, 200));
  fs.rmSync(root, { recursive: true, force: true });
}

// Audit runtime: sandbox off and ineffective denylist must not PASS
{
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-audit-test-"));
  const cfg = path.join(root, "openclaw.json5");
  fs.writeFileSync(cfg, "{ // comment\n agents: { defaults: { sandbox: { mode: 'off' } } }, tools: { subagents: { tools: { deny: ['message'] } } } }");
  const r = run([auditTool, "--config", cfg, "--json"]);
  let parsed = null; try { parsed = JSON.parse(r.out); } catch {}
  check("audit detects sandbox mode off", r.code !== 0 && parsed && parsed.results.some(x => x.level === "fail" && x.check === "sandbox"), r.out.slice(0, 200));
  check("audit rejects denylist without write restriction", parsed && parsed.results.some(x => x.check === "tools.subagents" && x.level !== "pass"), r.out.slice(0, 200));
  fs.rmSync(root, { recursive: true, force: true });
}

// Setup-commit end-to-end (greenfield transaction incl. workspace staging)
{
  const fx = makeFixture();
  const staging = path.join(fx.root, "staging"); const wsStaging = path.join(fx.root, "ws-staging");
  fs.mkdirSync(staging); fs.mkdirSync(wsStaging);
  for (const name of fs.readdirSync(fx.project)) {
    if (name.endsWith(".md")) fs.copyFileSync(path.join(fx.project, name), path.join(staging, name));
  }
  fs.writeFileSync(path.join(staging, "AGENTS.md"), fs.readFileSync(path.join(staging, "AGENTS.md"), "utf8").replace("setup_complete: true", "setup_complete: false"));
  for (const name of fs.readdirSync(fx.project)) if (name.endsWith(".md")) fs.rmSync(path.join(fx.project, name), { force: true });
  fs.rmSync(path.join(fx.workspace, "AGENTS.md"), { force: true });
  // Greenfield: render from staged project AGENTS without a live project AGENTS.md
  const rrender = run([renderTool, "--project", fx.project, "--project-agents", path.join(staging, "AGENTS.md"), "--workspace", fx.workspace, "--out", path.join(wsStaging, "AGENTS.md"), "--template", pkg, "--force"]);
  check("render-startcard greenfield uses staged project AGENTS", rrender.code === 0 && fs.existsSync(path.join(wsStaging, "AGENTS.md")), rrender.out.slice(0, 200));
  const c = run([commitTool, "--project", fx.project, "--workspace", fx.workspace, "--staging", staging, "--workspace-staging", wsStaging, "--backup-root", fx.backup, "--label", "test", "--json"]);
  let parsed = null; try { parsed = JSON.parse(c.out); } catch {}
  const liveAgents = fs.existsSync(path.join(fx.project, "AGENTS.md")) ? fs.readFileSync(path.join(fx.project, "AGENTS.md"), "utf8") : "";
  const liveWs = fs.existsSync(path.join(fx.workspace, "AGENTS.md")) ? fs.readFileSync(path.join(fx.workspace, "AGENTS.md"), "utf8") : "";
  check("setup-commit greenfield commits and sets setup_complete=true (project + workspace)", c.code === 0 && parsed && parsed.committed === true && /setup_complete: true/.test(liveAgents) && /setup_complete: true/.test(liveWs) && fs.existsSync(path.join(fx.project, "CHANGE.md")) && fs.existsSync(path.join(fx.project, "RELEASES.md")), c.out.slice(0, 300));
  fs.rmSync(fx.root, { recursive: true, force: true });
}

// --- Regression tests for reported v3.0.1 errors ---
{
  const fx = makeFixture();
  const existing = path.join(fx.workspace, "AGENTS.md");
  fs.writeFileSync(existing, "# Custom Workspace Rules\nINDIVIDUAL-RULE-123\n");
  const outDir = path.join(fx.root, "ws-custom"); fs.mkdirSync(outDir);
  const outFile = path.join(outDir, "AGENTS.md");
  const r = run([renderTool, "--project", fx.project, "--project-agents", path.join(fx.project, "AGENTS.md"), "--workspace", fx.workspace, "--existing", existing, "--out", outFile, "--template", pkg, "--force"]);
  const txt = fs.existsSync(outFile) ? fs.readFileSync(outFile, "utf8") : "";
  check("render-startcard preserves existing workspace content", r.code === 0 && txt.includes("INDIVIDUAL-RULE-123") && txt.includes("OPENCLAW-START-CARD:START"), r.out.slice(0, 200));
  fs.rmSync(fx.root, { recursive: true, force: true });
}
{
  const fx = makeFixture();
  const wf = path.join(fx.workspace, "AGENTS.md");
  let wt = fs.readFileSync(wf, "utf8").replace("# CORE-RULES – Verbindlicher Betriebskern", "# CORE-RULES – TAMPERED");
  fs.writeFileSync(wf, wt);
  const r = runLinter(fx);
  check("linter rejects tampered CORE-RULES block despite preserved hash marker", r.code !== 0 && /Embedded CORE-RULES content does not match/.test(r.out), r.out.split("\n").filter(l => /FAIL/.test(l)).join(" | "));
  fs.rmSync(fx.root, { recursive: true, force: true });
}
{
  const fx = makeFixture();
  const tasksPath = path.join(fx.project, "TASKS.md");
  fs.appendFileSync(tasksPath, "\n## AKTUELLE AUFGABE\n- **ID:** T-001\n- **Ziel:** Test\n");
  const r = runLinter(fx);
  check("active task **ID:** metadata is not double-counted", r.code === 0, r.out.split("\n").filter(l => /FAIL/.test(l)).join(" | "));
  fs.rmSync(fx.root, { recursive: true, force: true });
}
{
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-audit-wild-"));
  const cfg = path.join(root, "openclaw.json5");
  fs.writeFileSync(cfg, "{ agents: { defaults: { sandbox: { mode: 'all' } } }, tools: { subagents: { tools: { allow: ['*'] } } } }");
  const r = run([auditTool, "--config", cfg, "--json"]);
  let parsed = null; try { parsed = JSON.parse(r.out); } catch {}
  check("audit rejects wildcard subagent allowlist", parsed && parsed.results.some(x => x.check === "tools.subagents" && x.level === "fail"), r.out.slice(0, 200));
  fs.rmSync(root, { recursive: true, force: true });
}
{
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-audit-list-"));
  const cfg = path.join(root, "openclaw.json5");
  fs.writeFileSync(cfg, "{ agents: { defaults: { sandbox: { mode: 'off' } }, list: [{ id: 'dev', sandbox: { mode: 'all' } }] }, tools: { subagents: { tools: { deny: ['write','edit','apply_patch','exec','process','browser'] } } } }");
  const r = run([auditTool, "--config", cfg, "--agent", "dev", "--json"]);
  let parsed = null; try { parsed = JSON.parse(r.out); } catch {}
  check("audit reads agents.list and applies agent override", parsed && parsed.results.some(x => x.check === "agent-override" && x.level === "pass") && parsed.results.some(x => x.check === "sandbox" && x.level === "pass"), r.out.slice(0, 300));
  fs.rmSync(root, { recursive: true, force: true });
}
{
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-audit-strict-"));
  const cfg = path.join(root, "openclaw.json5");
  fs.writeFileSync(cfg, "{ agents: { defaults: { sandbox: { mode: 'non-main' } } }, tools: { subagents: { tools: { deny: ['write','edit','apply_patch','exec','process','browser'] } } } }");
  const r = run([auditTool, "--config", cfg, "--strict", "--json"]);
  check("audit-strict exits 1 on WARN", r.code === 1, "exit=" + r.code);
  fs.rmSync(root, { recursive: true, force: true });
}
{
  const fx = makeFixture();
  const { staging, wsStaging } = prepareStaging(fx);
  const lock = path.join(fx.project, ".openclaw-setup.lock");
  fs.writeFileSync(lock, JSON.stringify({ pid: 999999, created_at: new Date().toISOString() }));
  const c = run([commitTool, "--project", fx.project, "--workspace", fx.workspace, "--staging", staging, "--workspace-staging", wsStaging, "--backup-root", fx.backup, "--json"]);
  check("setup-commit does not delete a lock owned by another process", c.code !== 0 && fs.existsSync(lock), c.out.slice(0, 200));
  fs.rmSync(fx.root, { recursive: true, force: true });
}
{
  const fx = makeFixture();
  const { staging, wsStaging } = prepareStaging(fx);
  const sentinel = path.join(fx.project, "PROJECT.md");
  const before = fs.readFileSync(sentinel, "utf8");
  const journalPath = path.join(fx.project, ".openclaw-setup-journal.json");
  fs.writeFileSync(journalPath, JSON.stringify({ journal_version: 1, status: "in_progress", entries: [{ target: sentinel, existed: false, backupPath: null }], backupDir: fx.backup }));
  const c = run([commitTool, "--project", fx.project, "--workspace", fx.workspace, "--staging", staging, "--workspace-staging", wsStaging, "--backup-root", fx.backup, "--dry-run", "--json"]);
  const journalStill = JSON.parse(fs.readFileSync(journalPath, "utf8")).status === "in_progress";
  check("setup-commit --dry-run does not mutate files or rollback journal", c.code === 0 && fs.existsSync(sentinel) && fs.readFileSync(sentinel, "utf8") === before && journalStill, c.out.slice(0, 200));
  fs.rmSync(fx.root, { recursive: true, force: true });
}
{
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-backup-secret-"));
  const project = path.join(root, "project"); const workspace = path.join(root, "workspace"); const backup = path.join(root, "backup");
  fs.mkdirSync(project); fs.mkdirSync(workspace); fs.mkdirSync(backup);
  fs.writeFileSync(path.join(project, "AGENTS.md"), "---\nproject: X\n---\nsk-abcdefghijklmnopqrstuvwxyz123456\n");
  const b = run([backupTool, "--project", project, "--workspace", workspace, "--backup-root", backup, "--pre-setup", "--json"]);
  let parsed = null; try { parsed = JSON.parse(b.out); } catch {}
  check("backup --pre-setup fails when existing required file is skipped", b.code !== 0 && parsed && parsed.ok === false, b.out.slice(0, 250));
  fs.rmSync(root, { recursive: true, force: true });
}
{
  // package hygiene: no macOS metadata
  const bad = [];
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === ".DS_Store" || e.name === "__MACOSX") bad.push(path.join(d, e.name)); if (e.isDirectory()) walk(path.join(d, e.name)); } };
  walk(pkg);
  check("package contains no .DS_Store/__MACOSX", bad.length === 0, bad.join(", "));
  const tasksText = fs.readFileSync(path.join(pkg, "example/project/TASKS.md"), "utf8");
  check("example TASKS.md has no archived T-001 duplicate", !/\[x\] T-001/.test(tasksText), "found [x] T-001");
}

// Release documentation regression tests (v3.1.1)
{
  const fx = makeFixture();
  const b = run([backupTool, "--project", fx.project, "--workspace", fx.workspace, "--backup-root", fx.backup, "--json"]);
  let parsed = null; try { parsed = JSON.parse(b.out); } catch {}
  const paths = parsed && parsed.manifest && Array.isArray(parsed.manifest.files) ? parsed.manifest.files.map(f => f.path) : [];
  check("backup includes CHANGE.md and RELEASES.md", b.code === 0 && paths.includes("project/CHANGE.md") && paths.includes("project/RELEASES.md"), paths.join(", ").slice(0, 200));
  fs.rmSync(fx.root, { recursive: true, force: true });
}
{
  const fx = makeFixture();
  const orig = fs.readFileSync(path.join(fx.project, "TASKS.md"), "utf8");
  const b = run([backupTool, "--project", fx.project, "--workspace", fx.workspace, "--backup-root", fx.backup, "--json"]);
  let parsed = null; try { parsed = JSON.parse(b.out); } catch {}
  if (parsed && parsed.backupDir) {
    fs.writeFileSync(path.join(fx.project, "TASKS.md"), orig + "\nMODIFIED\n");
    const plan = run([backupTool, "--rollback-plan", parsed.backupDir, "--project", fx.project, "--workspace", fx.workspace, "--json"]);
    const noYes = run([backupTool, "--rollback", parsed.backupDir, "--project", fx.project, "--workspace", fx.workspace, "--json"]);
    const rb = run([backupTool, "--rollback", parsed.backupDir, "--project", fx.project, "--workspace", fx.workspace, "--yes", "--json"]);
    check("rollback plan/apply restores project files", plan.code === 0 && noYes.code !== 0 && rb.code === 0 && fs.readFileSync(path.join(fx.project, "TASKS.md"), "utf8") === orig, rb.out.slice(0, 200));
  } else check("rollback plan/apply restores project files", false, "no backupDir");
  fs.rmSync(fx.root, { recursive: true, force: true });
}
{
  const fx = makeFixture();
  fs.writeFileSync(path.join(fx.project, "CHANGE.md"), "# CHANGE.md – Testprojekt\n\n## [Unreleased]\n\n### Added\n- Neu\n\n### Fixed\n- Fix\n");
  fs.writeFileSync(path.join(fx.project, "RELEASES.md"), "# RELEASES.md – Testprojekt\n\n## [Unreleased]\n\n- **Status:** unpublished\n- **Build/Artefakt:** –\n- **Tests:** –\n- **Deployment:** –\n- **Rollback:** –\n");
  const agentsNoApp = fx.agents.replace('app_version: "1.0.0"\n', "").replace('last_release: "' + today + '"\n', "");
  fs.writeFileSync(path.join(fx.project, "AGENTS.md"), agentsNoApp);
  const r = runLinter(fx);
  check("unreleased project (Unreleased/unpublished, no app_version) passes", r.code === 0, r.out.split("\n").filter(l => /FAIL/.test(l)).join(" | "));
  fs.rmSync(fx.root, { recursive: true, force: true });
}

// Wizard command + migration regression
{
  const wiz = fs.readFileSync(path.join(pkg, "SETUP-WIZARD.md"), "utf8");
  check("SETUP-WIZARD render command passes --project-agents and --existing", /render-startcard\.mjs[^\n]*--project-agents[^\n]*--existing/.test(wiz));
}
{
  const fx = makeFixture();
  fs.writeFileSync(path.join(fx.workspace, "AGENTS.md"), "# Individuelle Workspace-Regeln\nCUSTOM-MIGRATION-RULE\n");
  const staging = path.join(fx.root, "staging-mig"); fs.mkdirSync(staging);
  fs.writeFileSync(path.join(staging, "AGENTS.md"), fx.agents.replace('project: "Testprojekt"', 'project: "UmbenanntProjekt"'));
  const out = path.join(fx.root, "ws-mig", "AGENTS.md"); fs.mkdirSync(path.dirname(out), { recursive: true });
  const r = run([renderTool, "--project", fx.project, "--project-agents", path.join(staging, "AGENTS.md"), "--workspace", fx.workspace, "--existing", path.join(fx.workspace, "AGENTS.md"), "--out", out, "--template", pkg, "--force"]);
  const txt = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "";
  check("wizard migration render keeps custom rules and uses new project name", r.code === 0 && txt.includes("CUSTOM-MIGRATION-RULE") && txt.includes("UmbenanntProjekt") && !txt.includes("**Name:** Testprojekt"), r.out.slice(0, 200));
  fs.rmSync(fx.root, { recursive: true, force: true });
}

// Package consistency
{
  const ver = p => {
    const t = fs.readFileSync(path.join(pkg, p), "utf8");
    const m = t.match(/template_version[:\s"']*([0-9]+\.[0-9]+\.[0-9]+)/);
    return m ? m[1] : null;
  };
  const readmeVer = (fs.readFileSync(path.join(pkg, "README.md"), "utf8").match(/Vorlagenversion:\*\*\s*([0-9.]+)/) || [])[1] || null;
  const versions = [ver("MASTER-PROMPT.md"), ver("SETUP-WIZARD.md"), ver("templates/AGENTS.md"), ver("example/AGENTS.md"), ver("example/project/AGENTS.md"), ver("templates/RESEARCH-BRIEF.md")];
  const exWs = fs.readFileSync(path.join(pkg, "example/workspace/AGENTS.md"), "utf8");
  const exWsOk = exWs.includes("Vorlagenversion: " + templateVersion) && exWs.includes("version=" + templateVersion) && exWs.includes("OPENCLAW-START-CARD:START");
  check("template versions consistent", versions.every(v => v === templateVersion) && readmeVer === templateVersion && exWsOk, JSON.stringify({ templateVersion, readmeVer, versions, exWsOk }));
  const required = ["CORE-RULES.md", "references/WORKFLOW.md", "references/INFRASTRUCTURE-SECURITY.md", "references/MEMORY-OPERATIONS.md", "references/SUBAGENTS.md", "references/LEARNING.md", "references/RESEARCH.md", "references/SECURITY-HARDENING.md", "templates/CHANGE.md", "templates/RELEASES.md", "tools/backup.mjs", "tools/render-startcard.mjs", "tools/audit-runtime.mjs", "tools/setup-commit.mjs", "tools/lib/common.mjs", "tests/run-tests.mjs"];
  const missing = required.filter(p => !fs.existsSync(path.join(pkg, p)));
  check("package required files present", missing.length === 0, missing.join(", "));
}

console.log("");
console.log("Tests: " + passCount + " passed, " + failCount + " failed");
if (failCount > 0) { console.log("Failures:\n- " + failures.join("\n- ")); process.exitCode = 1; }
