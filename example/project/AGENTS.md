---
project: "Notebook CLI"
project_path: "/Users/example/projects/notebook-cli"
template_version: "3.1.1"
setup_complete: true
setup_date: "2026-01-15"
app_version: "1.1.0"
versioning_scheme: "semver"
last_release: "2026-02-10"
release_channel: "stable"
version_control: "git"
backup_location: "/Users/example/backups/notebook-cli"
docs_language: "en"
learning_loop: true
learning_skill_mode: "auto"
learning_review_mode: "propose"
learning_review_interval: "weekly"
research_enabled: true
research_default_depth: "brief"
research_report_dir: "research"
research_language: "en"
research_watch_interval: "off"
subagents_mode: "read-only"
subagent_max_workers: 2
subagent_max_readonly: 2
subagent_max_depth: 1
subagent_timeout_scout_s: 900
subagent_timeout_reviewer_s: 900
subagent_timeout_worker_s: 1800
subagent_timeout_tester_s: 1200
subagent_timeout_max_s: 3600
build_command: "npm run build"
test_command: "npm test"
lint_command: "npm run lint"
deploy_command: "n/a (local CLI)"
approval_required: true
last_memory_lint: "2026-01-22"
---

# AGENTS.md – Notebook CLI

## Project

- **Name:** Notebook CLI
- **Purpose:** Small command-line tool for managing local Markdown notes.
- **Project path:** /Users/example/projects/notebook-cli
- **Project memory:** AGENTS.md, PROJECT.md, ARCHITECTURE.md, INFRASTRUCTURE.md, TASKS.md, DECISIONS.md, DEPLOYMENT.md, TASKS-ARCHIVE.md, CHANGE.md, RELEASES.md
- **Scratch notes:** SCRATCH.md (temporary)
- **Documentation language:** en
- **Version control:** Git
- **Backup location:** /Users/example/backups/notebook-cli

## Systems and Roles

- **Development system:** Mac mini, macOS; only machine for source code.
- **Server/hosting environment:** not present.
- **Test/execution systems:** not present (local tests suffice).
- **Network/remote access:** none required.

## Build, Test, and Verification

- **Build:** `npm run build`
- **Test:** `npm test`
- **Lint/typecheck:** `npm run lint`
- **Deployment/update:** n/a

## Known Pitfalls

- Paths with spaces in Windows shells: always quote them.

## Skills

| Skill | Source | Installed on | Purpose |
|---|---|---|---|
| reverse-engineer-anything | local | 2026-01-15 | Analysis of binaries and protocols |

## Learning Loop

- **Enabled:** yes
- **Learned skills:** auto
- **Project learning review:** propose
- **Interval:** weekly
- **Storage:** pitfalls → AGENTS.md; decisions → DECISIONS.md; tasks → TASKS.md; ephemeral → SCRATCH.md

## Research and Market Analysis

- **Enabled:** yes
- **Default depth:** brief
- **Report directory:** research/
- **Report language:** en
- **Allowed sources:** public web, own files
- **Recurring market scan:** off
- **Report format:** `templates/RESEARCH-BRIEF.md`

## Subagents

- **Mode:** read-only (no write workers approved)
- **Parallelism:** max 2 read-only; write workers not allowed; nesting max depth 1
- **Timeouts:** Scout 900 s, Reviewer 900 s, Worker 1800 s, Tester 1200 s; override max 3600 s
- **Memory:** subagents never write project memory files; only proposals with IDs to the main agent
- **Contact:** blockers/approvals via the main agent; no direct user contact

## Working Rules

- Change source code only on the development system.
- Never store secrets in project files.
- Add new dependencies only after a quick review of existing alternatives.
- Track tasks, bugs, and decisions with IDs (T-, B-, D-) and cross-reference them.
- On app releases update `CHANGE.md` and `RELEASES.md`.

## Approvals

- Destructive changes to user data: only after approval.

## Start Rules

0. The start card contains the embedded operating core; on session start/reset read start card + this AGENTS.md + TASKS.md + checkpoint.
1. Read AGENTS.md and TASKS.md.
2. Read ARCHITECTURE.md and DECISIONS.md as needed.
3. Inspect source code, reconstruct state, then work.
4. Session-start check: path, `setup_complete`, `last_memory_lint`, `template_version`; record deviations in TASKS.md.

## Multiple Projects

- Default: one OpenClaw agent per project. No registry; single project.

## Maintenance

- Memory lint weekly or when `last_memory_lint` is older than 7 days.
