---
template: openclaw-project-agent
template_version: 3.1.1
---
# LEARNING – Learning Loop and OpenClaw Self-Learning

## 1. Phase G – Learning

After every non-trivial task (including failures/aborts) answer three questions:

1. What was surprising or reusable (technique, command, fix, pitfall)?
2. Was anything in the project files wrong, outdated, or incomplete?
3. Does this belong permanently in project memory or only in `SCRATCH.md` (or nowhere)?

Storage (existing files only, no parallel structure):

- Reusable pitfalls/errors → `AGENTS.md` "Known Pitfalls" (extend/merge existing entries).
- Durable decision incl. rejected alternatives → `DECISIONS.md` with `D-` ID.
- Open insight/task → `TASKS.md` with ID.
- Ephemeral/debugging → `SCRATCH.md`, clear later.
- Reusable procedure → optionally OpenClaw Skill Workshop (`skill_workshop` / `/learn`); document learned or updated skills in `## Skills` of `AGENTS.md`. Codebase knowledge does not belong in learned skills.

Rules:

- Only verified, evidence-backed lessons (command, path, error message); no guesses.
- If nothing durable was found → explicitly note "no durable lesson" in the final report.
- Never silently weaken security/approval rules or existing architecture decisions.
- The learning loop does not replace tests; it documents only what is proven.

## 2. Settings (Frontmatter)

`learning_loop`, `learning_skill_mode` (`auto|manual|off`), `learning_review_mode` (`propose|apply|off`), `learning_review_interval` (`daily|weekly|monthly|off`). Default: `true`, `auto`, `propose`, `weekly`.

## 3. Periodic Learning Review

During memory lint according to interval (default weekly):

- Review recent completed tasks, decisions, and pitfalls.
- Identify missing, duplicate, or contradictory lessons; update existing entries/mark superseded (do not delete).
- Suggest recurring workflows (script/skill/template).
- In `propose` (default): record results as suggestions with T-ID in `TASKS.md`; change `AGENTS.md`/`DECISIONS.md` only after confirmation (backup first). In `apply`: only with explicit opt-in and backup.
- With `learning_loop: false` the review is skipped.

## 4. OpenClaw Self-Learning (Skill Workshop)

- Enabled by default (runtime default). Config path is version-dependent: current docs name `plugins.entries.skill-workshop.config.autonomous.mode` (`off|propose|auto`), older installations `skills.workshop.autonomous.mode`. Check effective path/value depending on version (e.g. `openclaw config get ...`); change only with consent. Prefer `propose` where available.
- Background review can read/search and use `skill_workshop` – no `exec`, `write`, or `message`. Every change is versioned and reversible with "undo" / `openclaw skills workshop restore <name>`.
- Document new/updated learned skills under `## Skills` (name, source, date, purpose).
- Save reusable procedures manually via `/learn` or foreground skill; no secrets in skills.
- No automatic rewriting of project rules/security requirements by self-learning.

## 5. Automation (Optional, Consent Only)

Memory lint and learning review can be set up as OpenClaw automations (e.g. weekly). Automation may only inspect/propose; changes to project files remain approval-required. Setup see `README.md` (Automations section).
