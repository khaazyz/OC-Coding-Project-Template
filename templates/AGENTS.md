---
project: "<Project name>"
project_path: "<absolute path>"
template_version: "3.1.1"
setup_complete: false
setup_date: ""
app_version: ""
versioning_scheme: "semver"
last_release: ""
release_channel: "stable"
openclaw_version: ""
compatibility_checked_at: ""
last_learning_review: ""
last_research_watch: ""
version_control: "<git|none|other>"
backup_location: "<path>"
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
build_command: "<command or n/a>"
test_command: "<command or n/a>"
lint_command: "<command or n/a>"
deploy_command: "<command or n/a>"
approval_required: true
last_memory_lint: ""
---

# AGENTS.md – <Project name>

## Project

- **Name:** <Project name>
- **Purpose:** <1–3 sentences>
- **Project path:** <absolute path>
- **Project memory:** AGENTS.md, PROJECT.md, ARCHITECTURE.md, INFRASTRUCTURE.md, TASKS.md, DECISIONS.md, DEPLOYMENT.md, TASKS-ARCHIVE.md, CHANGE.md, RELEASES.md
- **Scratch notes:** SCRATCH.md (temporary, not durable; clear after tasks)
- **Documentation language:** <language code, e.g. en/de; see docs_language>
- **Version control:** <Git / none / other>
- **Backup location:** <path, retention rule>

## Systems and Roles

- **Development system:** <system, OS, role; source code changes only here>
- **Server/hosting environment:** <system or "not present"; allowed tasks>
- **Test/execution systems:** <systems or "not present"; test tasks>
- **Network/remote access:** <paths; authorized access only>

## Build, Test, and Verification

- **Build:** `<command or n/a>`
- **Test:** `<command or n/a>`
- **Lint/typecheck:** `<command or n/a>`
- **Deployment/update:** `<command or n/a>`

## Known Pitfalls

Recurring stumbling blocks, platform quirks, quoting traps, fragile build steps, or known flaky tests. Add to this list whenever a problem repeats.

- <pitfall> – <handling/prevention>

## Skills

Skills used or installed in this project. Name the skill in the final report; record installations here with date, name, source, and purpose.

| Skill | Source | Installed on | Purpose |
|---|---|---|---|
| <Name> | <ClawHub/Git/local/managed/existing> | <YYYY-MM-DD> | <what it is used for> |

## Learning Loop

- **Enabled:** yes
- **Learned skills (OpenClaw Self-Learning):** auto (always document use/change under `## Skills`)
- **Project learning review:** propose (suggestions in `TASKS.md`; changes to `AGENTS.md`/`DECISIONS.md` only after confirmation)
- **Interval:** weekly (together with memory lint)
- **Storage:** known pitfalls → `AGENTS.md`; decisions → `DECISIONS.md`; tasks → `TASKS.md`; ephemeral → `SCRATCH.md`
- **Rules:** verified, evidence-backed lessons only; no duplicates; never weaken security/approval rules
- **Details:** `MASTER-PROMPT.md` and `references/LEARNING.md` (Phase G)

## Research and Market Analysis

- **Enabled:** yes
- **Default depth:** brief (quick | brief | deep)
- **Report directory:** research/
- **Report language:** en
- **Allowed sources/domains:** public web, own files (add project-specific rules)
- **Standard rules:** source citations required (URL + date), separate fact/estimate/assumption/opinion, 2 independent sources for key claims, no confidential internals in search queries, respect robots.txt/ToS/copyright, document "not found"
- **Report format:** `templates/RESEARCH-BRIEF.md` → report under `research/YYYY-MM-DD-<topic>.md`
- **Recurring market scan:** off (optional daily/weekly/monthly)
- **Details:** `references/RESEARCH.md`

## Subagents

- **Mode:** <disabled | read-only | full> (default: read-only; write workers only in full mode and with approval per task)
- **Parallelism:** max <2> write workers (with `version_control: none` always max 1/serial), max <2> read-only, total max 4; nesting max depth 1
- **Timeouts:** Scout <900> s, Reviewer <900> s, Worker <1800> s, Tester <1200> s; override max <3600> s
- **Memory:** subagents never write project memory files; only proposals with IDs to the main agent
- **Contact:** blockers/approvals via the main agent; no direct user contact
- **Details:** `references/SUBAGENTS.md`

## Working Rules

- Change source code only on the development system.
- No source code development on test or server systems.
- No unauthorized deployments, service restarts, or destructive changes.
- Create a backup before major/risky changes.
- Never store secrets in project files.
- Track tasks, bugs, and decisions with IDs (T-, B-, D-) and cross-reference them.
- On app releases update `CHANGE.md` (functional, user-facing) and `RELEASES.md` (technical: build/test/deployment/rollback).
- <project-specific rules>

## Approvals

- Production deployments / service restarts / destructive changes: only after explicit approval (default: yes).
- <additional approval rules>

## Start Rules (new session / after context loss)

0. The automatically loaded workspace start card contains the embedded operating core (`CORE-RULES.md`); on session start/reset read start card + this `AGENTS.md` + `TASKS.md` + latest checkpoint first.
1. Read this `AGENTS.md` and `TASKS.md` in the project folder first.
2. As needed, read `ARCHITECTURE.md`, `DECISIONS.md`, `INFRASTRUCTURE.md`, `DEPLOYMENT.md`, `references/`.
3. Then inspect the actual source code and reconstruct the latest state.
4. Only then continue work.
5. Session-start check: path exists, `setup_complete: true`, `last_memory_lint` not older than 7 days, `template_version` current (offer update/migration per `MIGRATIONS.md`). Record deviations in `TASKS.md` and report.

## Multiple Projects

- Default: one OpenClaw agent per project (own workspace, own project memory). Multiple projects in one agent only as an intentional exception.
- Registry: `PROJECTS.md` (if present). Ask if mapping is unclear.

## Maintenance

- Memory lint weekly, or when `last_memory_lint` is older than 7 days.
