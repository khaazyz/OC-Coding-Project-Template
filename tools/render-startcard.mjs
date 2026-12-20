#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { parseFrontmatterStrict, sha256Text } from "./lib/common.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const defaultTemplateDir = path.resolve(scriptDir, "..");

function usage() {
  console.log("Usage: node tools/render-startcard.mjs --project <projectDir> [--project-agents <AGENTS.md>] --workspace <workspaceDir> [--out <file>] [--existing <workspace/AGENTS.md>] [--template <templateDir>] [--dry-run] [--force]");
  console.log("Renders the workspace start card. Supports greenfield via --project-agents <staging/AGENTS.md>.");
  console.log("Preserves existing content: replaces only the generated block (markers) or appends it with --force. --existing reads base content from the live workspace file when rendering into staging.");
}
function parseArgs(argv) {
  const a = { project: null, projectAgents: null, workspace: null, out: null, existing: null, template: defaultTemplateDir, dryRun: false, force: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === "--help" || x === "-h") a.help = true;
    else if (x === "--dry-run") a.dryRun = true;
    else if (x === "--force") a.force = true;
    else if (["--project", "--project-agents", "--workspace", "--out", "--existing", "--template"].includes(x)) {
      if (!argv[i + 1]) throw new Error("Missing value for " + x);
      const k = x.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      a[k] = argv[++i];
    } else throw new Error("Unknown argument: " + x);
  }
  return a;
}
function stripFrontmatter(text) { return String(text || "").replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "").trim(); }
function backupPath(target) { const stamp = new Date().toISOString().replace(/[:.]/g, "-"); return target + ".bak-" + stamp; }
function writeAtomic(target, content) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const tmp = target + ".tmp-" + process.pid;
  fs.writeFileSync(tmp, content, { mode: 0o600 });
  fs.renameSync(tmp, target);
}

const args = parseArgs(process.argv.slice(2));
if (args.help) { usage(); process.exit(0); }
if (!args.project) { usage(); process.exit(1); }
const projectDir = path.resolve(args.project);
if (!args.workspace && !args.out) { usage(); process.exit(1); }
const workspaceDir = args.workspace ? path.resolve(args.workspace) : null;
const target = args.out ? path.resolve(args.out) : path.join(workspaceDir, "AGENTS.md");
let projectAgentsPath = args.projectAgents ? path.resolve(args.projectAgents) : path.join(projectDir, "AGENTS.md");
if (!fs.existsSync(projectAgentsPath)) {
  const fallback = path.join(projectDir, ".openclaw-setup-staging", "AGENTS.md");
  if (fs.existsSync(fallback)) projectAgentsPath = fallback;
}
if (!fs.existsSync(projectAgentsPath)) { console.error("Project AGENTS.md not found (use --project-agents for staging): " + projectAgentsPath); process.exit(1); }
const parsed = parseFrontmatterStrict(fs.readFileSync(projectAgentsPath, "utf8"));
if (parsed.errors.length || !parsed.data) { console.error("Project AGENTS.md frontmatter invalid: " + parsed.errors.join("; ")); process.exit(1); }
const fm = parsed.data;
const templateDir = path.resolve(args.template);
const tplPath = path.join(templateDir, "templates", "workspace-AGENTS.md");
const corePath = path.join(templateDir, "CORE-RULES.md");
if (!fs.existsSync(tplPath)) { console.error("workspace-AGENTS.md template not found: " + tplPath); process.exit(1); }
if (!fs.existsSync(corePath)) { console.error("CORE-RULES.md not found: " + corePath); process.exit(1); }
const coreRaw = fs.readFileSync(corePath, "utf8");
const coreSha = sha256Text(coreRaw);
const coreBody = stripFrontmatter(coreRaw);
let tpl = fs.readFileSync(tplPath, "utf8");
const version = String(fm.template_version || "unknown");
tpl = tpl.replace(/\{\{PROJECT_NAME\}\}/g, String(fm.project || ""))
  .replace(/\{\{PROJECT_PATH\}\}/g, String(fm.project_path || projectDir))
  .replace(/\{\{TEMPLATE_VERSION\}\}/g, version)
  .replace(/\{\{SETUP_COMPLETE\}\}/g, String(fm.setup_complete))
  .replace(/\{\{CORE_SHA256\}\}/g, coreSha)
  .replace(/\{\{CORE_RULES_BODY\}\}/g, coreBody);
if (!tpl.includes("OPENCLAW-START-CARD:START")) { console.error("Template missing start-card markers"); process.exit(1); }

if (workspaceDir && path.resolve(workspaceDir) === projectDir) {
  console.error("Refusing: workspaceDir equals projectDir; project AGENTS.md must not be overwritten.");
  process.exit(1);
}

const baseExistingPath = args.existing ? path.resolve(args.existing) : target;
if (args.existing && workspaceDir && baseExistingPath === path.join(workspaceDir, "AGENTS.md") && path.resolve(args.existing) === path.join(projectDir, "AGENTS.md")) {
  console.error("Refusing: existing file is project AGENTS.md"); process.exit(1);
}
let existing = fs.existsSync(baseExistingPath) ? fs.readFileSync(baseExistingPath, "utf8") : null;
let next = tpl;
let action = "create";
if (existing !== null) {
  const startRe = /<!-- OPENCLAW-START-CARD:START[\s\S]*?<!-- OPENCLAW-START-CARD:END -->/;
  if (startRe.test(existing)) {
    next = existing.replace(startRe, tpl.match(startRe)[0]);
    action = next === existing ? "unchanged" : "replace-block";
  } else {
    action = "append-block";
    next = existing.replace(/\s*$/, "") + "\n\n" + tpl;
  }
}
if (action === "unchanged" && !args.existing) { console.log("Keine Änderung: " + target); process.exit(0); }
if (args.dryRun) {
  console.log("Dry-Run: " + action + " -> " + target + " (version " + version + ", core " + coreSha.slice(0, 12) + ")");
  process.exit(0);
}
if (existing !== null && !args.force) {
  console.error("Refusing to modify existing " + baseExistingPath + " without --force (action: " + action + "). Review diff/approval first.");
  process.exit(2);
}
if (existing !== null && !args.existing && fs.existsSync(target)) {
  const bak = backupPath(target);
  fs.copyFileSync(target, bak);
  fs.chmodSync(bak, 0o600);
  console.log("Backup: " + bak);
}
writeAtomic(target, next);
console.log("Startkarte geschrieben (" + action + "): " + target);
