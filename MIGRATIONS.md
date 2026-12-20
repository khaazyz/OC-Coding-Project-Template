# MIGRATIONS.md – Template Updates for Existing Projects

This file describes how an existing project moves from one template version to the next.

**Procedure for every update:**

1. Create a timestamped backup of affected project and workspace files.
2. Compare `template_version` in project `AGENTS.md` with the target version.
3. Execute the relevant steps below; preserve existing content, add/merge only.
4. Set `template_version` to the target version.
5. Run `node tools/check-memory.mjs --project <project-path> --workspace <workspace>` and fix FAIL items.

---

## 3.1.0 → 3.1.1

- Use new templates `CHANGE.md`/`RELEASES.md` with `Unreleased`/`unpublished` instead of 1.0.0; do not overwrite existing release history.
- Add optional frontmatter fields: `app_version`, `versioning_scheme`, `last_release`, `release_channel`; align with `CHANGE.md`/`RELEASES.md` and `package.json` if present.
- Take over `tools/backup.mjs` and `tools/check-memory.mjs` from 3.1.1 (release files in backup, full release-history validation).
- Update `SETUP-WIZARD.md`/`README.md`/`references/`; set `template_version` to `3.1.1`.
- Run `node tests/run-tests.mjs`.

## 3.0.2 → 3.1.0

- Create new project memory files from `templates/CHANGE.md` and `templates/RELEASES.md` in the project folder (do not overwrite existing content; migrate existing app history if any).
- Add release history files and release rule to `AGENTS.md`; update `SETUP-WIZARD.md`/`README.md`/`tools/check-memory.mjs` to 3.1.0.
- Regenerate `example/`; set `template_version` to `3.1.0`.
- Run `node tests/run-tests.mjs` and `node tools/check-memory.mjs --project <project-path> --workspace <workspace>`.

## 3.0.1 → 3.0.2

- Take over tool updates: `tools/render-startcard.mjs` (greenfield `--project-agents`, `--existing`), `tools/setup-commit.mjs` (dry-run/lock/backup coverage/workspace status), `tools/check-memory.mjs` (core block content, ID metadata), `tools/audit-runtime.mjs` (wildcards, `agents.list`, `--strict`), `tools/backup.mjs` (`--pre-setup` error cases), and `tests/run-tests.mjs`.
- Set `template_version` to `3.0.2`; regenerate start card if needed.
- Run `node tests/run-tests.mjs` and `node tools/check-memory.mjs --project <project-path> --workspace <workspace>`.

## 3.0.0 → 3.0.1

- Update tools: `tools/check-memory.mjs`, `tools/backup.mjs`, `tools/audit-runtime.mjs`, `tools/render-startcard.mjs`, new `tools/setup-commit.mjs` and `tools/lib/common.mjs`; take over/run `tests/run-tests.mjs`.
- Re-render start card (`node tools/render-startcard.mjs --project <project-path> --workspace <workspace> --force`); it now contains the generated `CORE-RULES` block with `core_sha256`.
- Optionally add new frontmatter fields in `AGENTS.md`: `openclaw_version`, `compatibility_checked_at`, `last_learning_review`, `last_research_watch`.
- Create `SCRATCH.md` if missing (expected by linter).
- Update wizard/docs from package; set `template_version` to `3.0.1`.
- Run `node tools/check-memory.mjs --project <project-path> --workspace <workspace>` and `node tools/audit-runtime.mjs --agent <agent-id>`; fix FAIL, assess UNVERIFIED/WARN.

## 2.3.0 → 3.0.0

- **Modularization:** take over `CORE-RULES.md` and `references/` (WORKFLOW, INFRASTRUCTURE-SECURITY, MEMORY-OPERATIONS, SUBAGENTS, LEARNING, RESEARCH, SECURITY-HARDENING); `MASTER-PROMPT.md` is now a compact core hub.
- **Start card/operating core:** re-render workspace `AGENTS.md` with `CORE-RULES` core, read order, recovery protocol, and session-start check (`node tools/render-startcard.mjs --project <project-path> --workspace <workspace> --force`).
- **Linter:** replace `tools/check-memory.mjs` with strict version (YAML, schema, SemVer, dates, path identity, limits, secrets, staging `--files-dir`); run and fix FAIL.
- **Backup/setup:** use `tools/backup.mjs` (manifest, verify, restore test); take over wizard steps for staging/atomic commit and BOOTSTRAP backup; take over `tools/render-startcard.mjs` and `tools/audit-runtime.mjs`.
- **Tests:** take over and run `tests/run-tests.mjs`.
- **Project files:** optionally add start-card/recovery note to "Start Rules" in project `AGENTS.md`; no further fields required.
- Set `template_version` to `3.0.0`.

## 2.2.1 → 2.3.0

- Add frontmatter: `research_enabled: true`, `research_default_depth: "brief"`, `research_report_dir: "research"`, `research_language: "en"`, `research_watch_interval: "off"`.
- Add section `## Research and Market Analysis` to `AGENTS.md`; create report folder (default `research/`).
- Take over `templates/RESEARCH-BRIEF.md`.
- Take over `MASTER-PROMPT.md`/`SETUP-WIZARD.md` 2.3.0 (research section, wizard block 4c).
- Update `tools/check-memory.mjs` and run; fix FAIL.
- Set `template_version` to `2.3.0`.

## 2.2.0 → 2.2.1

- **Onboarding simplified:** if 2.2.0 replaced the default `BOOTSTRAP.md` with `templates/BOOTSTRAP.md`, remove the custom file; the default `BOOTSTRAP.md` may be left unchanged or (if onboarding is complete) deleted. `templates/BOOTSTRAP.md` is removed.
- Take over `SETUP-WIZARD.md`/`MASTER-PROMPT.md`/`templates/workspace-AGENTS.md`/`README.md` 2.2.1: default `BOOTSTRAP.md` is ignored and deleted after successful setup.
- Set `template_version` to `2.2.1`.

## 2.1.0 → 2.2.0

- **New agents/workspaces:** the default `BOOTSTRAP.md` can remain unchanged; it is not executed and is deleted by `SETUP-WIZARD.md` at the end of onboarding.
- **Already configured agents (`setup_complete: true`):** remove leftover `BOOTSTRAP.md` in workspace.
- Take over `SETUP-WIZARD.md`/`README.md` 2.2.0: persona block 5 extended with theme/emoji/avatar and `openclaw agents set-identity`; step 9a removes `BOOTSTRAP.md` after successful validation.
- Update `tools/check-memory.mjs` and run.
- Set `template_version` to `2.2.0`.

## 2.0.0 → 2.1.0

- Add frontmatter: `learning_loop: true`, `learning_skill_mode: "auto"`, `learning_review_mode: "propose"`, `learning_review_interval: "weekly"`.
- Add section `## Learning Loop` to `AGENTS.md` (storage matrix, rules, reference to Phase G).
- Extend `TASKS.md` Definition of Done with learning step (Phase G).
- Take over `MASTER-PROMPT.md`/`SETUP-WIZARD.md` 2.1.0 (Phase G, retrieval in Phase A, learning review in memory lint, wizard block 4b).
- Update `tools/check-memory.mjs` and run; fix FAIL.
- Set `template_version` to `2.1.0`.

## 1.3.2 → 2.0.0

- **Single source of truth:** convert workspace `AGENTS.md` to the compact start card per `templates/workspace-AGENTS.md`. Move detailed project rules/roles from workspace files into project `AGENTS.md` and only reference them from workspace (no duplication). Preserve existing workspace instructions, add start card.
- **Project `AGENTS.md`:** extend start rules with session-start check (path, `setup_complete`, `last_memory_lint`, `template_version`).
- **SCRATCH.md:** create from `templates/SCRATCH.md` as temporary workspace.
- **TASKS.md:** add checkpoint format; if missing, create `T-001` "Project Audit" as open task (verify build/test commands, fill architecture with real paths/modules).
- **Validator:** take over `tools/check-memory.mjs` from new package and run; fix FAIL, document WARN.
- **MASTER-PROMPT/SETUP-WIZARD:** take over 2.0.0 (effort classes, Definition of Ready, checkpoint schema, lessons-learned loop, scratch area, project audit, one agent per project).
- Set `template_version` to `2.0.0`.

## 1.3.1 → 1.3.2

- Add section `## Skills` with table (skill, source, installed on, purpose) to `AGENTS.md`.

## 1.3.0 → 1.3.1

- Documentation only (agent creation in OpenClaw). No project file changes needed.

## 1.2.0 → 1.3.0

- Add frontmatter fields: `subagents_mode`, `subagent_max_workers`, `subagent_max_readonly`, `subagent_max_depth`, `subagent_timeout_scout_s`, `subagent_timeout_reviewer_s`, `subagent_timeout_worker_s`, `subagent_timeout_tester_s`, `subagent_timeout_max_s`.
- Add section `## Subagents` to `AGENTS.md`.
- With `version_control: none`: set `subagents_mode` read-only or write workers serial (max 1).
- `max_depth` = 1, no nesting.

## 1.1.0 → 1.2.0

- `AGENTS.md` frontmatter: add `docs_language`.
- `AGENTS.md`: add section "Known Pitfalls"; add ID rule (`T-`, `B-`, `D-`).
- `TASKS.md`: add ID convention, task/bug IDs and cross-references; extend DoD with ID/skill points.
- `DECISIONS.md`: add ADR rules (`D-001`, `Affects`, `Superseded by`, status `superseded`).
- `TASKS-ARCHIVE.md`: add task ID to entries.
- Context checkpoints adopted in `MASTER-PROMPT.md` (no project document needed).

## 1.0.0 → 1.1.0

- Setup process: backup before first write, conflict/special cases (template behavior only, no project file requirement).
- No mandatory change to project documents.
