# AGENTS.md – Start Card (Workspace)

> Automatically loaded start card. Contains the binding operating core and read order. Detailed project rules and project memory live exclusively in the project folder (single source of truth) – do not duplicate them here.
> Template version: {{TEMPLATE_VERSION}}

## Active Project

- **Name:** {{PROJECT_NAME}}
- **Project path:** {{PROJECT_PATH}}
- **Project memory:** {{PROJECT_PATH}}/AGENTS.md and {{PROJECT_PATH}}/TASKS.md
- **Further memory files:** PROJECT.md, ARCHITECTURE.md, INFRASTRUCTURE.md, DECISIONS.md, DEPLOYMENT.md, CHANGE.md, RELEASES.md, TASKS-ARCHIVE.md
- **Operating rules:** project-agent-template/MASTER-PROMPT.md, CORE-RULES.md, and references/ (as needed)
- **Setup status:** setup_complete: {{SETUP_COMPLETE}}

## Binding Operating Core (generated – do not edit manually)

<!-- OPENCLAW-START-CARD:START version={{TEMPLATE_VERSION}} core_sha256={{CORE_SHA256}} -->
{{CORE_RULES_BODY}}
<!-- OPENCLAW-START-CARD:END -->

## Read Order at Session Start

1. Read this start card including the embedded operating core.
2. Read project `AGENTS.md` (including frontmatter).
3. Read project `TASKS.md`.
4. As needed: `ARCHITECTURE.md`, `DECISIONS.md`, `INFRASTRUCTURE.md`, `DEPLOYMENT.md`, `PROJECT.md`.
5. For special tasks: load the relevant file from `project-agent-template/references/` (e.g. `RESEARCH.md`, `SUBAGENTS.md`, `LEARNING.md`).
6. Then inspect only the source files relevant to the task.
7. If `setup_complete` is not true: continue onboarding via `project-agent-template/SETUP-WIZARD.md` (do not execute default `BOOTSTRAP.md`).

## After Context Compaction or Session Reset

1. Read this start card again.
2. Read project `AGENTS.md` and `TASKS.md` again.
3. Check the latest checkpoint in `TASKS.md`; reconstruct open work from it.
4. Read relevant reference files and source code as needed.
5. Only then continue work. Never derive rules from a compacted summary.

## Session-Start Check

- Does the project path exist?
- Do project name and project path match the frontmatter of project `AGENTS.md`?
- Is `setup_complete: true`?
- Is `last_memory_lint` empty or older than 7 days? Run memory lint.
- Is `template_version` older than the template version in the package (if `project-agent-template/` is in the workspace)? Offer update/migration per `MIGRATIONS.md`; do not overwrite automatically.
- Does `BOOTSTRAP.md` exist in the workspace? Do not follow the default ritual; continue onboarding via `SETUP-WIZARD.md`; after successful completion back up and remove it.
- On deviation: add an entry in project `TASKS.md` and report briefly.

## Rules

- Project rules live only in project `AGENTS.md`; do not duplicate project documentation here.
- Persona (`IDENTITY.md`, `SOUL.md`, `USER.md`) stays separate from project memory.
- The generated block between the markers is replaced on updates; content outside remains preserved.
