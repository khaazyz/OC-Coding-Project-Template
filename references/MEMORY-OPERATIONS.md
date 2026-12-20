---
template: openclaw-project-agent
template_version: 3.1.1
---
# MEMORY-OPERATIONS – Project Memory, Start Card, IDs, and Maintenance

## 1. Project Memory (Single Source of Truth)

In the project folder:

- `AGENTS.md` – binding project rules, frontmatter, build/test commands, pitfalls, skills, subagents, learning loop, research, start rules
- `PROJECT.md` – project overview: goal, feature set, technologies, status, limitations, open issues
- `ARCHITECTURE.md` – structure, modules, data structures, APIs, dependencies, critical paths
- `INFRASTRUCTURE.md` – actually present systems, roles, reachability, paths, "Last verified"
- `TASKS.md` – current task, open/completed tasks, known bugs, next steps, checkpoint, DoD
- `DECISIONS.md` – ADR format (D-ID, date, status, context, decision, consequences, alternatives, superseded by)
- `DEPLOYMENT.md` – build, release, update process, verification, recovery, backups
- `TASKS-ARCHIVE.md` – archived completed tasks (archiving ≠ deletion)
- `CHANGE.md` – functional changes/bug fixes/improvements between app versions (Keep a Changelog style, newest first)
- `RELEASES.md` – technical release history: build, tests, deployment, backup/restore, rollback, approval

Also: `SCRATCH.md` (temporary, clear after tasks), `research/` (research reports), optional `PROJECTS.md`.

Rules:

- Reuse existing files; do not overwrite important content.
- Track tasks, bugs, decisions with stable IDs (`T-001`, `B-001`, `D-001`) and cross-reference. Mark superseded decisions as `superseded` with `Superseded by`, do not delete. Never reassign IDs.
- Update architecture in `ARCHITECTURE.md`, relevant decisions in `DECISIONS.md`, update-process changes in `DEPLOYMENT.md`, pitfalls in `AGENTS.md`.
- On every app release update `CHANGE.md` (user-facing) and `RELEASES.md` (technical); `DEPLOYMENT.md` remains the permanent runbook.
- Only relevant, durably useful information; no chat logs.
- Token/size budget: keep `AGENTS.md` and `TASKS.md` compact (guideline ≤ ~12 KB); archive completed tasks.

## 2. Machine-Readable Project Header (YAML Frontmatter in AGENTS.md)

Important fields: `project`, `project_path`, `template_version`, `setup_complete`, `setup_date`, `app_version`, `versioning_scheme`, `last_release`, `release_channel`, `openclaw_version`, `compatibility_checked_at`, `last_learning_review`, `last_research_watch`, `version_control`, `backup_location`, `docs_language`, `learning_loop`, `learning_skill_mode`, `learning_review_mode`, `learning_review_interval`, `research_enabled`, `research_default_depth`, `research_report_dir`, `research_language`, `research_watch_interval`, `subagents_mode`, `subagent_max_workers`, `subagent_max_readonly`, `subagent_max_depth`, `subagent_timeout_*`, `build_command`, `test_command`, `lint_command`, `deploy_command`, `approval_required`, `last_memory_lint`.

The header must be valid YAML; no placeholders in machine-readable values. `tools/check-memory.mjs` validates it deterministically.

## 3. OpenClaw Agent Memory (Start Card)

The workspace `AGENTS.md` contains only:

- project name and absolute project path
- reference to project memory and references
- embedded binding operating core (`CORE-RULES.md`)
- read order, context recovery, session-start check

Detailed project rules, roles, and documentation live exclusively in project `AGENTS.md`; do not duplicate them in workspace files. The start card is generated from project frontmatter (`tools/render-startcard.mjs`) so project name/path/version stay consistent.

## 4. Session-Start Check

Before work on every new session:

- Does `project_path` exist? Do project name and path match start card/project `AGENTS.md`?
- Is `setup_complete: true`? Otherwise continue onboarding via `SETUP-WIZARD.md`.
- Is `last_memory_lint` empty or older than 7 days? Run memory lint.
- Is `template_version` older than the template version? Offer update/migration (`MIGRATIONS.md`); do not overwrite automatically.
- Does `BOOTSTRAP.md` exist? Do not execute it; after successful onboarding back up and delete it.
- On deviation: add entry in `TASKS.md` and report briefly.

## 5. Maintenance Routine (Memory Lint)

At least weekly or at session start when `last_memory_lint` is older than 7 days:

- Run `node tools/check-memory.mjs --project <project-path> --workspace <workspace>`; fix FAIL, assess WARN.
- Check paths/systems, roles, "Last verified" dates.
- Archive completed tasks; are open tasks correct? `DECISIONS.md` statuses valid?
- Documents compact and free of outdated/duplicate info? Build/test/deploy commands correct?
- Secrets? `SCRATCH.md` free of durable content/secrets?
- Run learning review (details: `references/LEARNING.md`).
- Learned/updated skills documented in `## Skills`?

Record result briefly in `TASKS.md` and `last_memory_lint`. If unsure about deletions, ask instead of removing. Optional OpenClaw automation (see `README.md`), consent required.

## 6. Persona

`IDENTITY.md`, `SOUL.md`, `USER.md` describe name, tone, communication style, and user preferences – separate from project memory. Change only with consent; do not mix with technical project details. Persist identity for UI/channels via `openclaw agents set-identity` (Wizard Block 5).
