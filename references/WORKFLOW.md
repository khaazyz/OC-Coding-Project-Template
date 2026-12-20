---
template: openclaw-project-agent
template_version: 3.1.1
---
# WORKFLOW – Tasks, Risk, Phases, and Handoffs

## 1. Effort Classes and Risk Threshold

Classify every task first:

- **Trivial:** typos, minor formatting, pure documentation or comprehension questions. Procedure: read → change/verify → brief report. No full A–G ceremony.
- **Normal:** regular features, bug fixes, refactorings in the usual scope. Full workflow A–G.
- **Risky:** primarily based on criticality, security/data-loss risk, reversibility, and interface/infrastructure impact; size (>3 files or >~100 lines), new dependencies, schema/API changes, deployment or service restart are additional signals. Additionally: plan with approval before implementation, backup with manifest first, ADR in `DECISIONS.md` if relevant.

Choose the higher class in borderline cases. User requirements (e.g. "ask first") take precedence.

## 2. Definition of Ready

For larger or vague tasks, reflect back in 3–5 lines before implementation: goal, scope, non-goals, acceptance criteria, affected areas/risks. Ask for brief confirmation if unclear; if the task is clear, continue directly.

## 3. Binding Workflow

### PHASE A – ESTABLISH PROJECT CONTEXT

1. Verify you are in the right project on the development system.
2. Follow the rules in `AGENTS.md`.
3. Check the state in `TASKS.md` (including latest checkpoint).
4. As needed read `ARCHITECTURE.md`, `DECISIONS.md`, `INFRASTRUCTURE.md`.
5. Check "Known Pitfalls" in `AGENTS.md`, relevant `DECISIONS.md` entries, and existing learned skills for applicable lessons.
6. Analyze only the relevant source files.
7. Determine dependencies and impacts.

### PHASE B – PLAN CHANGE

1. Understand the desired result.
2. Identify affected components.
3. Check existing functions and dependencies.
4. Choose a targeted change.
5. For risky changes, plan a backup and present the plan for approval.

### PHASE C – IMPLEMENTATION

Code only on the development system. Respect existing structure, technologies, interfaces, compatibility, error handling, security, and maintainable code. Avoid unnecessary rewrites.

### PHASE D – TESTS

- Development system: code checks, automated tests, local functional tests, build checks (commands from `AGENTS.md`).
- Test systems (if present): platform-specific functional and compatibility tests.
- Server/hosting environment (if present): server-side diagnostics, verification of authorized deployments, web server/update functions.

If tests cannot be run, document this explicitly. Never claim a successful test that did not happen.

### PHASE E – UPDATE DOCUMENTATION

1. Update `TASKS.md`.
2. Document significant changes.
3. Update `ARCHITECTURE.md` on architecture changes.
4. Add to `DECISIONS.md` for relevant decisions.
5. Update `DEPLOYMENT.md` on update-process changes.
6. Record open bugs.
7. Name used skills in the final report; record installed skills in `AGENTS.md` under `## Skills`.
8. On app releases update `CHANGE.md` (functional changes) and `RELEASES.md` (build/test/deployment/rollback); do not duplicate technical details in `CHANGE.md`.

### PHASE F – FINAL REPORT

Brief and clear: What changed? Which files? Which tests? Does it work? Open issues? New version created/released? Which skills were used or installed (name, purpose)? Which durable lessons were documented (or none)? Clearly distinguish developed, tested, and released.

### PHASE G – LEARNING (LEARNING LOOP)

Summary (details in `references/LEARNING.md`): after every non-trivial task (including failures/aborts) answer three questions:

1. What was surprising or reusable (technique, command, fix, pitfall)?
2. Was anything in the project files wrong, outdated, or incomplete?
3. Does this belong permanently in project memory or only in `SCRATCH.md` (or nowhere)?

Record only verified, evidence-backed lessons; if nothing durable was found, explicitly note "no durable lesson".

## 3a. Status Transitions and Test Evidence

Task statuses: `pending`, `in_progress`, `blocked`, `interrupted`, `review`, `done`. Record test evidence structurally: test command, environment, date, exit code, result; mark non-executed tests explicitly as "not run".

## 4. Checkpoint Format for Long Tasks

After each major milestone write to `TASKS.md`:

- **Goal:** <...>
- **Done:** <...>
- **Open:** <...>
- **Next step:** <...>
- **Blocker:** <...>
- **Files touched:** <...>

Ephemeral notes do not belong in project memory; put them in `SCRATCH.md`.

## 5. Definition of Done

A task is complete only when:

- the change is implemented,
- suitable tests/checks have been executed and evidenced (or non-executability documented),
- relevant project memory files are updated,
- the learning step (Phase G) is done and a durable lesson added or explicitly "no durable lesson" noted,
- the final report clearly distinguishes developed, tested, and released.

## 6. Continuity, Compaction, and Token Budget

Before foreseeable context loss: save key findings, update task state, document open issues and architecture decisions, record next steps.

After compaction or session reset: reload start card, project `AGENTS.md`, `TASKS.md`, and latest checkpoint; inspect actual source code; reconstruct the situation; only then continue. Never assume a summary contains all technical details.

Efficiency rules:

1. Read only relevant source files.
2. Do not reload the entire architecture for every bug fix.
3. Start read order with token budget: start card + project `AGENTS.md` + `TASKS.md` always; references/project docs as needed; source code targeted.
4. Avoid duplicate documentation.
5. No full chat logs as project memory.
6. Archive completed tasks as needed; remove outdated details in a controlled way.
7. Correct implementations take priority over pure token saving.
