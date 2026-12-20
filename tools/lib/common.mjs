import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const secretPatterns = [
  ["openai-key", /\bsk-[A-Za-z0-9_-]{16,}\b/],
  ["github-token", /\bgh[pousr]_[A-Za-z0-9]{20,}\b/],
  ["github-pat", /github_pat_[A-Za-z0-9_]{20,}/],
  ["aws-key", /\bAKIA[0-9A-Z]{16}\b/],
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["credential-assignment", /\b(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["']?[A-Za-z0-9_\-./+=]{12,}/i]
];

export function hasSecret(text) {
  return secretPatterns.some(([, re]) => re.test(String(text || "")));
}

export function findSecretHits(text) {
  const hits = [];
  const lines = String(text || "").split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    for (const [label, re] of secretPatterns) {
      if (re.test(lines[i])) hits.push({ line: i + 1, pattern: label });
    }
  }
  return hits;
}

export function parseFrontmatterStrict(text) {
  const errs = [];
  const m = String(text || "").match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!m) return { data: null, errors: ["No frontmatter block found (must start at first line with ---)."] };
  const data = {};
  const lines = m[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (raw.includes("\t")) { errs.push("Tab character in frontmatter line " + (i + 2)); continue; }
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const idx = line.indexOf(":");
    if (idx <= 0) { errs.push("Invalid YAML line " + (i + 2) + ": " + line); continue; }
    const key = line.slice(0, idx).trim();
    if (!/^[A-Za-z0-9_-]+$/.test(key)) { errs.push("Invalid key name on line " + (i + 2) + ": " + key); continue; }
    if (Object.prototype.hasOwnProperty.call(data, key)) { errs.push("Duplicate frontmatter key: " + key); continue; }
    let val = line.slice(idx + 1).trim();
    if (val === "") { data[key] = ""; continue; }
    if (val[0] === '"' || val[0] === "'") {
      const q = val[0];
      let out = "";
      let closed = false;
      for (let j = 1; j < val.length; j++) {
        const c = val[j];
        if (q === '"' && c === "\\" && j + 1 < val.length) { out += val[j + 1]; j++; continue; }
        if (c === q) {
          closed = true;
          const rest = val.slice(j + 1).trim();
          if (rest && !rest.startsWith("#")) errs.push("Unexpected text after quoted value for " + key + " on line " + (i + 2));
          break;
        }
        out += c;
      }
      if (!closed) errs.push("Unclosed quote for key " + key + " on line " + (i + 2));
      else data[key] = out;
    } else {
      const hash = val.indexOf(" #");
      if (hash >= 0) val = val.slice(0, hash).trim();
      // Explicitly restricted format: reject flow collections / YAML block indicators / anchors / tags.
      if (/^[\[\]{}&*!|>@`]/.test(val)) {
        errs.push("Unsupported YAML flow/block syntax for key " + key + " on line " + (i + 2) + " (use a quoted scalar)");
        continue;
      }
      if (val === "true") data[key] = true;
      else if (val === "false") data[key] = false;
      else if (/^-?\d+$/.test(val)) data[key] = Number(val);
      else data[key] = val;
    }
  }
  return { data, errors: errs };
}

export function parseSemver(v) {
  const m = String(v || "").match(/^(\d+)\.(\d+)\.(\d+)$/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
export function cmpSemver(a, b) {
  const pa = parseSemver(a), pb = parseSemver(b);
  if (!pa || !pb) return null;
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1;
  return 0;
}
export function isValidDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
  if (!m) return false;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}
export function daysIntoPast(s) {
  if (!isValidDate(s)) return null;
  const [y, m, d] = String(s).split("-").map(Number);
  const t = Date.UTC(y, m - 1, d);
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.floor((today - t) / 86400000);
}
export function sha256Text(text) { return crypto.createHash("sha256").update(text).digest("hex"); }
export function sha256File(p) { return crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex"); }

export function resolveWithin(baseDir, rel) {
  const base = path.resolve(baseDir);
  const abs = path.resolve(base, rel);
  if (abs !== base && !abs.startsWith(base + path.sep)) return { ok: false, abs, reason: "path escapes base directory" };
  return { ok: true, abs };
}
export function isSafeRelativePath(rel) {
  if (typeof rel !== "string" || !rel || path.isAbsolute(rel)) return false;
  const norm = path.normalize(rel);
  if (norm === ".." || norm.startsWith(".." + path.sep)) return false;
  if (rel.split(/[\\/]/).some(seg => seg === "..")) return false;
  return true;
}
export function readJsonSafe(p) { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return null; } }

// Minimal standards-conscious JSON5 parser (objects, arrays, strings, numbers, comments, trailing commas).
export function parseJson5(text) {
  let i = 0;
  const s = String(text || "");
  function skip() {
    for (;;) {
      while (i < s.length && /\s/.test(s[i])) i++;
      if (s.startsWith("//", i)) { while (i < s.length && s[i] !== "\n") i++; continue; }
      if (s.startsWith("/*", i)) { const end = s.indexOf("*/", i + 2); if (end < 0) throw new Error("unterminated block comment"); i = end + 2; continue; }
      break;
    }
  }
  function parseString() {
    const q = s[i++];
    let out = "";
    while (i < s.length) {
      const c = s[i++];
      if (c === q) return out;
      if (c === "\\") {
        const e = s[i++];
        if (e === "n") out += "\n";
        else if (e === "r") out += "\r";
        else if (e === "t") out += "\t";
        else if (e === "b") out += "\b";
        else if (e === "f") out += "\f";
        else if (e === "u") { out += String.fromCharCode(parseInt(s.slice(i, i + 4), 16)); i += 4; }
        else if (e === "\n") { /* line continuation */ }
        else out += e;
      } else out += c;
    }
    throw new Error("unterminated string");
  }
  function parseNumber() {
    const m = s.slice(i).match(/^[+-]?(?:0x[0-9a-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/);
    if (!m) throw new Error("invalid number at " + i);
    i += m[0].length;
    return Number(m[0]);
  }
  function parseIdent() {
    const m = s.slice(i).match(/^[A-Za-z_$][A-Za-z0-9_$]*/);
    if (!m) throw new Error("invalid identifier at " + i);
    i += m[0].length;
    return m[0];
  }
  function parseValue() {
    skip();
    const c = s[i];
    if (c === "{") return parseObject();
    if (c === "[") return parseArray();
    if (c === '"' || c === "'") return parseString();
    if (c === "-" || c === "+" || (c >= "0" && c <= "9") || c === ".") return parseNumber();
    const id = parseIdent();
    if (id === "true") return true;
    if (id === "false") return false;
    if (id === "null") return null;
    if (id === "Infinity") return Infinity;
    if (id === "NaN") return NaN;
    throw new Error("unexpected token " + id);
  }
  function parseObject() {
    i++; // {
    const obj = {};
    skip();
    if (s[i] === "}") { i++; return obj; }
    for (;;) {
      skip();
      let key;
      if (s[i] === '"' || s[i] === "'") key = parseString(); else key = parseIdent();
      skip();
      if (s[i] !== ":") throw new Error("expected ':' after key " + key);
      i++;
      obj[key] = parseValue();
      skip();
      if (s[i] === ",") { i++; skip(); if (s[i] === "}") { i++; return obj; } continue; }
      if (s[i] === "}") { i++; return obj; }
      throw new Error("expected ',' or '}' in object");
    }
  }
  function parseArray() {
    i++; // [
    const arr = [];
    skip();
    if (s[i] === "]") { i++; return arr; }
    for (;;) {
      arr.push(parseValue());
      skip();
      if (s[i] === ",") { i++; skip(); if (s[i] === "]") { i++; return arr; } continue; }
      if (s[i] === "]") { i++; return arr; }
      throw new Error("expected ',' or ']' in array");
    }
  }
  const val = parseValue();
  skip();
  if (i !== s.length) throw new Error("unexpected trailing content at " + i);
  return val;
}
