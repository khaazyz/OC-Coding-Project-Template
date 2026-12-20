# Changelog

## 3.1.1 – 2026-12-20

Fixes the open corrections to v3.1.0:

- **Backup:** added `CHANGE.md` and `RELEASES.md` to `MEMORY_FILES` in `tools/backup.mjs`.
- **Version validation:** `check-memory.mjs` validates the entire release history in `CHANGE.md`/`RELEASES.md` (SemVer, duplicates, missing/contradictory entries, status values, top versions, required release fields); contradictions in released versions = FAIL; `Unreleased`/`unpublished` accepted.
- **App version:** optional frontmatter fields `app_version`, `versioning_scheme`, `last_release`, `release_channel`; checked against release history and `package.json`; wizard block 4d added.
- **Unreleased projects:** `templates/CHANGE.md`/`templates/RELEASES.md` start with `[Unreleased]`/`Status: unpublished` instead of 1.0.0; sample project still shows 1.0.0/1.1.0.
- **Tests:** regression tests for backup release files, setup commit with release history, rollback, invalid/contradictory versions, and unreleased projects.
- **Packaging:** ZIPs checked for absence of `.DS_Store`/`__MACOSX`; template version bumped to 3.1.1.
- **Localization:** entire template translated to English (README, core docs, references, templates, example, tool messages, tests); default `docs_language`/`research_language` in templates set to `en`.

## 3.1.0 – 2026-12-20

- **App version documentation:** new required files `CHANGE.md` (functional changes/fixes/improvements, Keep a Changelog) and `RELEASES.md` (technical release history: build, tests, deployment, backup/restore, rollback, approval).
- Templates, AGENTS/memory docs, wizard steps 7/9, linter (required files, sections, version consistency), README, and example project (1.0.0/1.1.0) extended.
- Template version bumped to 3.1.0.

## 3.0.2 – 2026-12-19

Fixes the 15 findings from the v3.0.1 review:

- `render-startcard.mjs`: greenfield via `--project-agents <staging/AGENTS.md>`; `--existing` preserves individual workspace content during staging (marker block replacement).
- `setup-commit.mjs`: dry-run mutates neither files nor journal; lock is deleted only if acquired by this process; commit refuses to overwrite files without backup coverage; workspace start card also gets `setup_complete: true` after final validation.
- `check-memory.mjs`: verifies the actual embedded `CORE-RULES` block against hash/source (detects tampering); `**ID:**` metadata of the current task is no longer counted as an extra T-ID declaration.
- `audit-runtime.mjs`: wildcard/all allowlists and unknown alias/plugin tools no longer yield PASS; `agents.list` overrides detected; `--strict` treats WARN as blocking too.
- `backup.mjs`: `--pre-setup` no longer reports success when existing required files were skipped due to secret/read errors.
- Example project: duplicate T-001 in `TASKS.md`/`TASKS-ARCHIVE.md` fixed; `.DS_Store`/`__MACOSX` removed from package.
- Tests: 12 new regression tests (47 total); all green.
- Template version bumped to 3.0.2.

## 3.0.1 – 2026-12-19

Stability and security update per review (v3.0.0):

- **Setup/transaction (SET-01 to SET-07):** workspace start card rendered into `workspace/.openclaw-setup-workspace-staging/AGENTS.md` and validated together with project staging (`--workspace-files-dir`); new `tools/setup-commit.mjs` with lock, journal, atomic commit, final validation, `setup_complete` only after validation, automatic rollback, and recovery of incomplete transactions; greenfield backup without project `AGENTS.md` (`--pre-setup`, `--backup-root`); start-card renderer with markers/hash, block replacement, backup, diff/force rule, and protection when workspace=project path; draft/auto-mode rules tightened.
- **Security/runtime audit (SEC-01 to SEC-07):** effective sandbox mode (off/non-main/all/unknown → FAIL/WARN/PASS/UNVERIFIED), agent overrides merged, effective subagent tool policy (write/shell tools) instead of mere list existence, JSON5 parser, UNVERIFIED status and `--strict` release mode; no config changes without consent.
- **Linter/schema (LIN-01 to LIN-09):** shared module `tools/lib/common.mjs` (parser, schema, dates, paths, secrets); YAML flow/block syntax rejected; configured `research_report_dir` used for scan/path checks; start-card core verified via `core_sha256` against `CORE-RULES.md`; required sections, `SCRATCH.md`, T-/B-/D-ID duplicates, optional fields, placeholder/secret rules.
- **Backup (BAK-01 to BAK-07):** greenfield-capable, backup type/expected/missing/skipped files in manifest, enforced permissions 0700/0600, manifest schema and path safety checks (no traversal/symlinks), rollback plan/apply with `--yes`, configured research path, code backups via `--extra`.
- **Architecture (ARCH-01 to ARCH-05):** `CORE-RULES.md` actually generated into the start card (markers + hash); write lock/journal for concurrent setups; recovery/priority rules documented.
- **Learning/subagents (LEARN, SUB):** current Skill Workshop config paths documented version-dependently; budget/isolation rules and open live tests noted.
- **Workflow/maintenance (WF, MTN):** risk classification by criticality/reversibility; status transitions/test evidence; optional maintenance timestamps (`last_learning_review`, `last_research_watch`), `openclaw_version`, `compatibility_checked_at`.
- **Tests/package (QA-01 to QA-04):** automated tests including new P0/P1 regressions (staging, greenfield backup/permissions, manifest safety, sandbox/audit, setup commit, core-rule hash); `.DS_Store` removed from package; example kept as complete memory.
- Template version bumped to 3.0.1.

## 3.0.0 – 2026-12-19

Comprehensive hardening and modularization per v2.3.0 review:

- **Architecture/rule binding (A-01 to A-04):** `CORE-RULES.md` as binding operating core; workspace start card embeds core rules, read order, mandatory reference to `MASTER-PROMPT.md`, and context recovery protocol; `MASTER-PROMPT.md` reduced to compact core hub; details in `references/`; start card generated via `tools/render-startcard.mjs` from project frontmatter; validator checks core rules/project consistency.
- **Linter (V-01 to V-11, G-01 to G-04):** strict YAML parser (syntax/duplicates/unknown keys), schema/types, SemVer, real calendar dates incl. future dates, path identity via realpath, minimum content/headings/required sections, placeholder check, hard worker/read-only/timeout limits (FAIL), secret scan across project/workspace/scratch/draft/research files, verification dates/decision IDs/T-IDs, staging mode `--files-dir`; automated regression tests `tests/run-tests.mjs`.
- **Setup (W-01 to W-08):** staging + pre-validation + atomic commit; structured draft resume; backup with manifest; greenfield rules; auto mode explicit only and with assumptions; BOOTSTRAP.md backed up before deletion; conflict/special-case handling retained.
- **Backups (B-01 to B-04):** `tools/backup.mjs` with manifest (SHA-256), verify and restore test; secret/cache exclusion; initial backup; permissions 0700/0600; BOOTSTRAP backup.
- **Security/subagents (S-01 to S-07, SA-01 to SA-03):** `references/SECURITY-HARDENING.md` for technical enforcement (sandbox, subagent tool policy, depth/concurrency/timeouts, approval gates, secret store, network); `tools/audit-runtime.mjs` read-only config audit; technical enforcement clearly separated from policy text; config changes only with consent.
- **OpenClaw points (P-01 to P-04):** template version/consistency check, start-card rendering, workspace/BOOTSTRAP checks, skill documentation rule retained.
- **Research (R-01 to R-05):** budgets/search log/freshness/source checks in `references/RESEARCH.md` and `templates/RESEARCH-BRIEF.md`; confidentiality/quality rules; optional market scan as automation documented.
- **Learning loop (L-01 to L-05):** Phase G, memory-lint/learning review, dedupe/supersede, OpenClaw Skill Workshop, optional automation documented.
- **Efficiency/automation (E-01 to E-04, M-01/M-02):** modular core instead of monolith, token budget/read order, references only as needed; automation notes in README/security reference.
- **Example:** example project retained as reference; test fixtures cover valid/invalid cases.
- Template version bumped to 3.0.0.

## 2.3.0 – 2026-12-19

- New MASTER-PROMPT section "Research and Market Analysis": depth levels (Quick Scan / Research Brief / Deep Dive), research workflow, source/evidence rules, quality gate, storage in `research/`, market-analysis building blocks (TAM/SAM/SOM, competitor matrix, trends/risks), optional recurring market scan.
- New template `templates/RESEARCH-BRIEF.md`.
- Frontmatter fields: `research_enabled`, `research_default_depth`, `research_report_dir`, `research_language`, `research_watch_interval`.
- Wizard block 4c asks research settings per project; step 7/9 write and validate fields and create report folder.
- README section "Research and Market Analysis", script checks `research_*` fields.
- Template version bumped to 2.3.0.

## 2.2.1 – 2026-12-19

- **Onboarding simplified:** no BOOTSTRAP replacement anymore. The default `BOOTSTRAP.md` remains unchanged, is not executed as a ritual, and is deleted by `SETUP-WIZARD.md` (step 9a) after onboarding.
- `templates/BOOTSTRAP.md` removed.
- `SETUP-WIZARD.md`, `MASTER-PROMPT.md`, `templates/workspace-AGENTS.md`, `README.md`, and `MIGRATIONS.md` switched to the simpler flow.
- Template version bumped to 2.2.1.

## 2.2.0 – 2026-12-19

- **Custom onboarding via `templates/BOOTSTRAP.md`:** replaced the default OpenClaw ritual in new agent workspaces; started setup wizard including optional persona/identity; optional handling of OpenClaw recommendations; deleted itself after successful setup (retained on abort).
- **Persona/identity in wizard (block 5):** extended with vibe/theme, signature emoji, optional avatar; persistence via `openclaw agents set-identity` with success check and fallback.
- **Onboarding completion (step 9a):** remove `BOOTSTRAP.md` after passed validation and `setup_complete: true`; keep on errors/blockers.
- Start card checks `BOOTSTRAP.md`; validator warns if left despite setup_complete.
- README and MIGRATIONS updated; template version bumped to 2.2.0.

## 2.1.0 – 2026-12-19

- **Learning loop (Hermes-style):** workflow phase "Phase G – Learning": three reflection questions after every non-trivial task, storage matrix, evidence requirement, explicit "no durable lesson".
- **Retrieval:** Phase A checks "Known Pitfalls", relevant `DECISIONS.md` entries, and existing learned skills.
- **Learning review in memory lint:** weekly (or per interval); identifies missing/duplicate/contradictory lessons and suggests tasks/scripts/skills. Default `propose`: suggestions in `TASKS.md`, changes only after confirmation and backup.
- **OpenClaw self-learning:** learned skills remain usable; document new/updated skills under `## Skills`; no separate learning log.
- Frontmatter fields `learning_loop`, `learning_skill_mode`, `learning_review_mode`, `learning_review_interval`.
- Wizard block 4b; templates/example section `## Learning Loop`; DoD extended; validator checks fields.
- Template version bumped to 2.1.0.

## 2.0.0 – 2026-12-19

- **Topology (point 1):** recommendation "one agent per project" in MASTER-PROMPT, README, PROJECTS.md, and wizard; multi-project only as intentional exception.
- **Single source of truth + start card (point 2):** workspace `AGENTS.md` contains only compact start card (`templates/workspace-AGENTS.md`); MASTER-PROMPT and wizard switched to start card, read order, session-start check.
- **Validation script (point 3):** `tools/check-memory.mjs` checks files, frontmatter, paths, subagent invariants, secret patterns, sizes, verification dates, optional workspace start card; exit 1 on FAIL.
- **Migration path (point 5):** `MIGRATIONS.md` from 1.0.0 to 2.0.0; wizard update mode uses migration table.
- **Setup and project audit separated (point 6):** wizard adds `T-001` "Project Audit" as first open task; audit runs after setup.
- **Effort classes/risk threshold (point 7):** trivial / normal / risky incl. concrete thresholds.
- **Definition of Ready (point 8):** short reflection for larger/vague tasks.
- **Checkpoint schema (point 9):** fixed format in MASTER-PROMPT and TASKS template.
- **Lessons-learned loop (point 14):** recurring errors documented in AGENTS.md/DECISIONS.md; checked in maintenance.
- **Scratch area (point 15):** `SCRATCH.md` temporary; wizard/template/memory lint integrated.
- Template version bumped to 2.0.0.

## 1.3.2 – 2026-12-19

- Documentation requirement for skills: used skills named in final report, installed skills recorded in `AGENTS.md` under `## Skills`.
- `## Skills` section in AGENTS.md template and example; DoD in TASKS.md extended.
- No broader skill policy or wizard questions (intentionally omitted).
- Template version bumped to 1.3.2.

## 1.3.1 – 2026-12-19

- README extended with instructions for creating a new agent in OpenClaw (`openclaw agents add`, copying template into workspace, optional identity/bindings, first session with bootstrap sentence).
- Template version bumped to 1.3.1.

## 1.3.0 – 2026-12-19

- New MASTER-PROMPT section "Subagents and Delegation" (roles, rules, handoff, orchestration, timeouts).
- Fixed rules: read-only default; subagents never write project memory; max depth 1; max 2 write workers (with `version_control: none` serial max 1); max 2 read-only; total max 4.
- Role-dependent timeouts: Scout/Reviewer 900 s, Worker 1800 s, Tester 1200 s; override max 3600 s.
- Wizard block 4a asks subagent settings per project; frontmatter fields and `## Subagents` in AGENTS template/example.
- Template version bumped to 1.3.0.

## 1.2.0 – 2026-12-19

- Task, bug, decision IDs with cross-references in TASKS/DECISIONS/ARCHIVE templates and MASTER-PROMPT (point 3).
- "Known Pitfalls" section in AGENTS template, wizard question and maintenance rule (point 5).
- Context checkpoints during long tasks after each major milestone (point 13).
- Configurable documentation language: `docs_language` frontmatter, wizard question, writing and validation rule (point 14).
- Point 8 (subagent delegation) deferred until separately clarified.
- Template version bumped to 1.2.0.

## 1.1.0 – 2026-12-19

- Backup before setup as mandatory step before first write: timestamped backup of workspace/agent files and existing project memory (point 7).
- Section "Conflicts and Special Cases": workspace = project path, multiple subprojects, contradictory existing docs, missing permissions/paths, prompt-injection protection, incomplete answers, blocker handling (point 12).
- References in pre-analysis, dry run, writing and validation added.
- Template version bumped to 1.1.0.

## 1.0.0 – 2026-12-19

First version of the split template:

- Split into `MASTER-PROMPT.md` (permanent) and `SETUP-WIZARD.md` (one-time).
- Templates for AGENTS.md, PROJECT.md, ARCHITECTURE.md, INFRASTRUCTURE.md, TASKS.md, DECISIONS.md, DEPLOYMENT.md, TASKS-ARCHIVE.md.
- Machine-readable YAML frontmatter in AGENTS.md.
- Idempotent setup with setup marker, draft state and resume.
- Branched questionnaire by project type, derivation from existing manifests, "don't know" option, shortcuts, progress indicator.
- Dry run with diff/preview before writing, validation afterwards incl. required sections, paths, secret patterns, readiness report.
- Optional persona/working-style block (separate from project memory, consent only).
- Operating mode: start read order with token budget, Definition of Done, session-end continuity.
- Maintenance routine (memory lint) with "last verified", archiving, stale checks.
- Template versioning, bootstrap sentence, PROJECTS.md, compact example.
