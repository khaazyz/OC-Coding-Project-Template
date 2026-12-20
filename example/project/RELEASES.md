# RELEASES.md – Notebook CLI

Technical release history. The permanent runbook is in `DEPLOYMENT.md`; functional changes in `CHANGE.md`.

## [1.1.0] – 2026-02-10

- **Status:** deployed
- **Task reference:** T-004
- **Build/artifact:** notebook-cli 1.1.0 (dist/, checksum in manifest)
- **Tests:** `npm test` – green, local environment, exit 0
- **Deployment:** local release, approved by user
- **Backup/restore test:** backup before release, restore test green
- **Migrations/breaking changes:** none
- **Rollback:** previous version restorable from backup
- **Known issues/follow-ups:** none

## [1.0.0] – 2026-01-15

- **Status:** deployed
- **Task reference:** T-001
- **Build/artifact:** notebook-cli 1.0.0
- **Tests:** `npm test` – green, exit 0
- **Deployment:** initial local release
- **Backup/restore test:** initial backup verified
- **Migrations/breaking changes:** none
- **Rollback:** reinstall possible
- **Known issues/follow-ups:** none
