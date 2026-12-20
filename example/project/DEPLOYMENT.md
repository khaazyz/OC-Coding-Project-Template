# DEPLOYMENT.md – Notebook CLI

## Build
- **System:** local development system
- **Command:** `npm run build`
- **Artifacts:** `dist/`

## Versioning
- **Scheme:** SemVer

## Release / Update Process
1. Run tests
2. Create build
3. Install locally

## Verifying a New Version
- `npm test`

## Recovery After a Failed Update
1. Restore backup
2. Start previous version

## Backups
- **Location:** /Users/example/backups/notebook-cli
- **Method:** `node tools/backup.mjs` with manifest and restore test
- **Retention:** no automatic deletion
