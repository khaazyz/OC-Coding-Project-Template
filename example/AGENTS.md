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
---

# AGENTS.md – Example (Notebook CLI)

Sample project agent rules for a fictional CLI project.

## Project

- **Name:** Notebook CLI
- **Purpose:** Manage local Markdown notes from the command line.
- **Project path:** /Users/example/projects/notebook-cli
- **Project memory:** AGENTS.md, PROJECT.md, ARCHITECTURE.md, INFRASTRUCTURE.md, TASKS.md, DECISIONS.md, DEPLOYMENT.md, TASKS-ARCHIVE.md, CHANGE.md, RELEASES.md
- **Documentation language:** en

## Working Rules

- Change source code only on the development system.
- Never store secrets in project files.
- Track tasks/bugs/decisions with IDs and cross-reference them.
- Update `CHANGE.md` and `RELEASES.md` on releases.

## Start Rules

Read the workspace start card and this file, then `TASKS.md`, before working.
