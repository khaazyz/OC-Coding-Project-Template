#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { parseJson5 } from "./lib/common.mjs";

function usage() {
  console.log("Usage: node tools/audit-runtime.mjs [--config <path>] [--agent <id>] [--json] [--strict]");
  console.log("Read-only audit of OpenClaw hardening hints. Never modifies configuration.");
  console.log("Statuses: PASS, WARN, FAIL, UNVERIFIED. --strict exits 1 on FAIL/WARN/UNVERIFIED.");
}
function parseArgs(argv) {
  const a = { config: process.env.OPENCLAW_CONFIG || path.join(os.homedir(), ".openclaw", "openclaw.json"), agent: null, json: false, strict: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === "--help" || x === "-h") a.help = true;
    else if (x === "--json") a.json = true;
    else if (x === "--strict") a.strict = true;
    else if (x === "--config" || x === "--agent") { if (!argv[i + 1]) throw new Error("Missing value for " + x); a[x.slice(2)] = argv[++i]; }
    else throw new Error("Unknown argument: " + x);
  }
  return a;
}
function obj(v) { return v && typeof v === "object" && !Array.isArray(v); }
function mergeEntry(base, override) {
  const out = { ...(obj(base) ? base : {}) };
  if (obj(override)) {
    for (const [k, v] of Object.entries(override)) {
      out[k] = obj(v) && obj(out[k]) ? mergeEntry(out[k], v) : v;
    }
  }
  return out;
}
const args = parseArgs(process.argv.slice(2));
if (args.help) { usage(); process.exit(0); }
const results = [];
function add(level, check, message) { results.push({ level, check, message }); }
let cfg = null;
if (!fs.existsSync(args.config)) {
  add("unverified", "config", "OpenClaw config not found: " + args.config);
} else {
  try {
    cfg = parseJson5(fs.readFileSync(args.config, "utf8"));
    add("pass", "config", "Config parsed (JSON5): " + args.config);
  } catch (e) {
    add("fail", "config", "Config could not be parsed: " + e.message + " (values not shown)");
  }
}
if (cfg) {
  const defaults = obj(cfg.agents) && obj(cfg.agents.defaults) ? cfg.agents.defaults : {};
  let agentEntry = {};
  if (args.agent && obj(cfg.agents)) {
    if (obj(cfg.agents.entries) && obj(cfg.agents.entries[args.agent])) agentEntry = cfg.agents.entries[args.agent];
    else if (Array.isArray(cfg.agents.list)) {
      const found = cfg.agents.list.find(e => obj(e) && (e.id === args.agent || e.name === args.agent));
      if (found) agentEntry = found;
    } else if (obj(cfg.agents.list) && obj(cfg.agents.list[args.agent])) agentEntry = cfg.agents.list[args.agent];
  }
  if (args.agent && Object.keys(agentEntry).length > 0) add("pass", "agent-override", "Agent-specific config found for " + args.agent + " (entries/list; overrides applied)");
  else if (args.agent) add("info", "agent-override", "No agent override found for " + args.agent + "; evaluating defaults");
  const effAgents = mergeEntry(defaults, agentEntry);
  const effTools = mergeEntry(obj(cfg.tools) ? cfg.tools : {}, obj(agentEntry.tools) ? agentEntry.tools : {});
  const effSub = mergeEntry(obj(effAgents.subagents) ? effAgents.subagents : {}, obj(agentEntry.subagents) ? agentEntry.subagents : {});

  // Sandbox effective mode
  const sandbox = agentEntry.sandbox !== undefined ? agentEntry.sandbox : defaults.sandbox;
  let sbMode = null;
  if (sandbox === false) sbMode = "off";
  else if (obj(sandbox)) {
    if (sandbox.enabled === false) sbMode = "off";
    else if (typeof sandbox.mode === "string") sbMode = sandbox.mode.toLowerCase();
    else if (sandbox.enabled === true) sbMode = "unknown-enabled";
  }
  if (sbMode === "all") add("pass", "sandbox", "Effective sandbox mode: all");
  else if (sbMode === "non-main") add("warn", "sandbox", "Effective sandbox mode: non-main (main session runs on host)");
  else if (sbMode === "off") add("fail", "sandbox", "Effective sandbox is disabled (mode/off)");
  else add("unverified", "sandbox", "Sandbox mode not verifiable from config (got: " + String(sbMode) + ")");

  // Subagent tool policy (effective)
  const subTools = obj(effTools.subagents) && obj(effTools.subagents.tools) ? effTools.subagents.tools : null;
  const dangerousWrite = ["write", "edit", "apply_patch"];
  const dangerousExec = ["exec", "process", "browser"];
  const lower = arr => (Array.isArray(arr) ? arr.map(x => String(x).toLowerCase()) : null);
  if (!subTools) add("fail", "tools.subagents", "No effective tools.subagents.tools policy found; read-only subagents are not enforced");
  else if (Array.isArray(subTools.allow)) {
    const allow = lower(subTools.allow);
    const safeReadOnly = ["read", "ls", "view_image", "web_search", "web_fetch", "memory_search", "memory_get", "sessions_history", "sessions_search", "skill_workshop"];
    if (allow.includes("*") || allow.includes("all")) add("fail", "tools.subagents", "Subagent allowlist contains wildcard/all; read-only cannot be guaranteed");
    else {
      const badW = allow.filter(x => dangerousWrite.includes(x));
      const badE = allow.filter(x => dangerousExec.includes(x));
      const unknown = allow.filter(x => !safeReadOnly.includes(x) && !dangerousWrite.includes(x) && !dangerousExec.includes(x));
      if (badW.length) add("fail", "tools.subagents", "Subagent allowlist permits write-capable tools: " + badW.join(", "));
      else if (badE.length) add("warn", "tools.subagents", "Subagent allowlist permits shell/browser tools (indirect writes possible): " + badE.join(", "));
      else if (unknown.length) add("unverified", "tools.subagents", "Subagent allowlist contains unknown/alias/plugin tools that cannot be verified: " + unknown.join(", "));
      else add("pass", "tools.subagents", "Subagent allowlist contains only verifiable read-only tools");
    }
  } else if (Array.isArray(subTools.deny)) {
    const deny = lower(subTools.deny);
    const missingW = dangerousWrite.filter(x => !deny.includes(x));
    const missingE = dangerousExec.filter(x => !deny.includes(x));
    if (missingW.length) add("fail", "tools.subagents", "Subagent denylist does not block write tools: missing " + missingW.join(", "));
    else if (missingE.length) add("warn", "tools.subagents", "Subagent denylist blocks write tools but shell tools remain possible: missing " + missingE.join(", "));
    else add("pass", "tools.subagents", "Subagent denylist blocks write and shell tools");
  } else add("unverified", "tools.subagents", "tools.subagents.tools has neither allow nor deny array; cannot verify read-only");

  // Subagent limits
  const depth = effSub.maxSpawnDepth;
  if (typeof depth === "number" && depth <= 1) add("pass", "subagents.depth", "maxSpawnDepth=" + depth);
  else if (typeof depth === "number") add("warn", "subagents.depth", "maxSpawnDepth=" + depth + " (>1 allows nesting)");
  else add("unverified", "subagents.depth", "maxSpawnDepth not configured (runtime default may allow nesting)");
  const maxChildren = effSub.maxChildrenPerAgent;
  if (typeof maxChildren === "number" && maxChildren <= 4) add("pass", "subagents.maxChildren", "maxChildrenPerAgent=" + maxChildren);
  else if (typeof maxChildren === "number") add("warn", "subagents.maxChildren", "maxChildrenPerAgent=" + maxChildren + " (>4)");
  else add("unverified", "subagents.maxChildren", "maxChildrenPerAgent not configured");
  const maxConc = effSub.maxConcurrent;
  if (typeof maxConc === "number" && maxConc <= 2) add("pass", "subagents.maxConcurrent", "maxConcurrent=" + maxConc);
  else if (typeof maxConc === "number") add("warn", "subagents.maxConcurrent", "maxConcurrent=" + maxConc + " (>2)");
  else add("unverified", "subagents.maxConcurrent", "maxConcurrent not configured");
  const runTimeout = effSub.runTimeoutSeconds;
  if (typeof runTimeout === "number" && runTimeout > 0 && runTimeout <= 3600) add("pass", "subagents.runTimeout", "runTimeoutSeconds=" + runTimeout);
  else if (typeof runTimeout === "number") add("warn", "subagents.runTimeout", "runTimeoutSeconds=" + runTimeout + " (outside 1..3600 or 0=unlimited)");
  else add("unverified", "subagents.runTimeout", "runTimeoutSeconds not configured (default may be unlimited)");

  // Secrets / approvals / network cannot be fully verified from JSON alone
  add("unverified", "secrets", "Secret-store/backup exclusions and .env handling cannot be verified from config alone (see references/SECURITY-HARDENING.md)");
  add("unverified", "approvals", "Deploy/restart approval gates and SSH restrictions cannot be verified from config alone");
  add("unverified", "network", "Network egress/domain allowlist cannot be verified from config alone");

  if (typeof effTools.profile === "string") add("pass", "tools.profile", "tools.profile=" + effTools.profile);
  else add("unverified", "tools.profile", "tools.profile not set in effective config");
}

const counts = { pass: 0, warn: 0, fail: 0, unverified: 0, info: 0 };
for (const r of results) if (counts[r.level] !== undefined) counts[r.level]++;
const ok = counts.fail === 0;
const verified = counts.fail === 0 && counts.warn === 0 && counts.unverified === 0;
const report = { ok, verified, strict: args.strict, config: args.config, agent: args.agent, counts, results };
if (args.json) console.log(JSON.stringify(report, null, 2));
else {
  for (const r of results) {
    const tag = r.level === "pass" ? "[OK]" : r.level === "warn" ? "[WARN]" : r.level === "fail" ? "[FAIL]" : r.level === "unverified" ? "[UNVERIFIED]" : "[INFO]";
    console.log(tag + " " + r.check + ": " + r.message);
  }
  console.log("");
  console.log("Result: " + counts.pass + " PASS, " + counts.warn + " WARN, " + counts.fail + " FAIL, " + counts.unverified + " UNVERIFIED");
}
process.exitCode = (args.strict ? verified : ok) ? 0 : 1;
