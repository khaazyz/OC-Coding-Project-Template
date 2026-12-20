---
template: openclaw-project-agent
template_version: 3.1.1
---
# SUBAGENTS – Delegation, Roles, Limits, and Handoff

Subagents are optional tools for clearly scoped, delegable work. The main agent remains responsible for the assignment, integration, tests, project memory, and final report. Load this file for delegation tasks.

## 1. When to Delegate

Suitable: independent research/analysis, code/security/docs review, platform-specific test runs, mechanical changes in separate areas.

Unsuitable: small changes, sequential decisions, architecture questions, tasks requiring user questions, simultaneous writes to the same files or project memory, deployments, service restarts, destructive actions, pure status summaries.

## 2. Roles

- **Scout/Researcher:** read-only; research/analysis; report with file/line or source references.
- **Reviewer/Verifier:** read-only; reviews a change/result in fresh context, runs checks, reports findings with severity.
- **Worker/Implementer:** only in `full` mode and after explicit approval per task; writes only within explicit write scope, implements and tests, returns file overview and test evidence.
- **Tester:** read-only on source code; runs platform-specific tests; temporary test artifacts allowed.

## 3. Binding Rules

- Default mode is `read-only` (Scouts/Reviewers). Write workers only if `subagents_mode: full` is approved in `AGENTS.md` and the task justifies it.
- Subagents NEVER write canonical project memory files. They may suggest changes (T-/B-/D-IDs, pitfalls, doc corrections); the main agent verifies and records them.
- **No nesting:** max depth 1; children are leaves and do not spawn.
- **Parallelism:** max 2 write workers; with `version_control: none` always max 1 write worker (serial). Max 2 read-only parallel; total max 4 active subagents.
- **Write scope:** always explicit write scope or explicitly read-only. Nothing outside that scope. No secrets, no global OpenClaw settings, no production config, no deployments/restarts.
- **Backup:** before the first write worker create a timestamped backup with manifest (`tools/backup.mjs`).
- **Per-spawn timeouts:** Scout 900 s, Reviewer 900 s, Worker 1800 s, Tester 1200 s; main agent override max 3600 s per task. No auto-restart after timeout.
- **Context mode:** `isolated` by default; `fork` only when the task necessarily depends on conversation history.
- Subagents cannot contact the user directly (`message`/`sessions_send` blocked). Blockers/approval needs go to the main agent; it asks the user.
- Start once and wait for completion events; no polling loops. No duplicate completion reports.
- Technical enforcement (tool policy, sandbox, no memory write access) see `references/SECURITY-HARDENING.md`. Policy text alone is not a guarantee.

## 4. Handoff Standard

Every spawn task includes:

- role and goal/deliverable
- project path and relevant files/modules
- constraints from `AGENTS.md` (source only on development system, no secrets, approvals, no deployments, no Git init with `none`)
- write scope or explicitly read-only
- verification task (commands, expected test evidence)
- output format: summary, changed files, test commands + result, open questions/risks, proposed memory updates with IDs; no full chat logs
- timeout

## 5. Orchestration and Failure Cases

1. Decide delegation; create task with T-ID in `TASKS.md` and note delegation.
2. Create backup before write workers.
3. Spawn subagents; run only independent work in parallel.
4. Verify results (check claims yourself, inspect diff/tests), integrate, final tests, update docs, final report.
5. Timeout/error/abort: do not auto-restart; inspect partial actions, record state in `TASKS.md`, start replacement with tighter scope if needed.
6. After Gateway restart: evaluate results of interrupted children; never assume partial changes are complete.

Recommended OpenClaw limits (change only with consent): `maxSpawnDepth: 1`, set `maxChildrenPerAgent` to match project limits, restrict subagent tool policy.
