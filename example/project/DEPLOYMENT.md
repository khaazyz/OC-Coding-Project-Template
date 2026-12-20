# DEPLOYMENT.md – Notizbuch-CLI

## Build
- **System:** lokales Entwicklungssystem
- **Befehl:** `npm run build`
- **Artefakte:** `dist/`

## Versionierung
- **Schema:** SemVer

## Release / Update-Prozess
1. Tests ausführen
2. Build erstellen
3. Lokal installieren

## Prüfung einer neuen Version
- `npm test`

## Wiederherstellung bei fehlerhaftem Update
1. Backup zurückspielen
2. Vorherige Version starten

## Sicherungen
- **Ort:** /Users/example/backups/notizbuch-cli
- **Verfahren:** `node tools/backup.mjs` mit Manifest und Restore-Test
- **Aufbewahrung:** keine automatische Löschung
