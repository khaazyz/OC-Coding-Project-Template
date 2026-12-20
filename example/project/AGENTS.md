---
project: "Notizbuch-CLI"
project_path: "/Users/example/projects/notizbuch-cli"
template_version: "3.1.1"
setup_complete: true
setup_date: "2026-01-15"
app_version: "1.1.0"
versioning_scheme: "semver"
last_release: "2026-02-10"
release_channel: "stable"
version_control: "git"
backup_location: "/Users/example/backups/notizbuch-cli"
docs_language: "de"
learning_loop: true
learning_skill_mode: "auto"
learning_review_mode: "propose"
learning_review_interval: "weekly"
research_enabled: true
research_default_depth: "brief"
research_report_dir: "research"
research_language: "de"
research_watch_interval: "off"
subagents_mode: "read-only"
subagent_max_workers: 2
subagent_max_readonly: 2
subagent_max_depth: 1
subagent_timeout_scout_s: 900
subagent_timeout_reviewer_s: 900
subagent_timeout_worker_s: 1800
subagent_timeout_tester_s: 1200
subagent_timeout_max_s: 3600
build_command: "npm run build"
test_command: "npm test"
lint_command: "npm run lint"
deploy_command: "n/a (lokales CLI)"
approval_required: true
last_memory_lint: "2026-01-22"
---

# AGENTS.md – Notizbuch-CLI

## Projekt

- **Name:** Notizbuch-CLI
- **Zweck:** Kleines Kommandozeilen-Werkzeug zum Verwalten lokaler Markdown-Notizen.
- **Projektpfad:** /Users/example/projects/notizbuch-cli
- **Projektgedächtnis:** AGENTS.md, PROJECT.md, ARCHITECTURE.md, INFRASTRUCTURE.md, TASKS.md, DECISIONS.md, DEPLOYMENT.md, TASKS-ARCHIVE.md, CHANGE.md, RELEASES.md
- **Arbeitsnotizen:** SCRATCH.md (temporär)
- **Dokumentationssprache:** de
- **Versionsverwaltung:** Git
- **Sicherungsort:** /Users/example/backups/notizbuch-cli

## Systeme und Rollen

- **Entwicklungssystem:** Mac mini, macOS; einzige Maschine für Quellcode.
- **Server-/Hosting-Umgebung:** nicht vorhanden.
- **Test-/Ausführungssysteme:** nicht vorhanden (lokale Tests genügen).
- **Netzwerk/Fernzugang:** keiner erforderlich.

## Build, Test und Prüfung

- **Build:** `npm run build`
- **Test:** `npm test`
- **Lint/Typecheck:** `npm run lint`
- **Deployment/Update:** n/a

## Bekannte Fallstricke

- Pfade mit Leerzeichen in Windows-Shell: immer in Anführungszeichen setzen.

## Skills

| Skill | Quelle | Installiert am | Zweck |
|---|---|---|---|
| reverse-engineer-anything | lokal | 2026-01-15 | Analyse von Binärdateien und Protokollen |

## Lernschleife

- **Aktiv:** ja
- **Gelernte Skills:** auto
- **Projekt-Learning-Review:** propose
- **Intervall:** weekly
- **Ablage:** Fallstricke → AGENTS.md; Entscheidungen → DECISIONS.md; Aufgaben → TASKS.md; kurzlebig → SCRATCH.md

## Recherche und Marktanalyse

- **Aktiv:** ja
- **Standardtiefe:** brief
- **Berichtsordner:** research/
- **Berichtssprache:** de
- **Erlaubte Quellen:** öffentliches Web, eigene Dateien
- **Wiederkehrender Markt-Scan:** off
- **Berichtsformat:** `templates/RESEARCH-BRIEF.md`

## Subagenten

- **Modus:** read-only (keine Write-Worker freigegeben)
- **Parallelität:** max. 2 Read-only; Write-Worker nicht erlaubt; Nesting max. Tiefe 1
- **Timeouts:** Scout 900 s, Reviewer 900 s, Worker 1800 s, Tester 1200 s; Override max. 3600 s
- **Gedächtnis:** Subagenten schreiben nie die Projektgedächtnisdateien; nur Vorschläge mit IDs an den Hauptagenten
- **Kontakt:** Blocker/Approvals über den Hauptagenten; kein direkter Nutzerkontakt

## Arbeitsregeln

- Quellcodeänderungen ausschließlich auf dem Entwicklungssystem.
- Keine Geheimnisse in Projektdateien speichern.
- Neue Abhängigkeiten nur nach kurzer Prüfung bestehender Alternativen.
- Aufgaben, Bugs und Entscheidungen mit IDs führen (T-, B-, D-) und querverweisen.
- Bei App-Releases `CHANGE.md` und `RELEASES.md` aktualisieren.

## Freigaben

- Destruktive Änderungen an Nutzerdaten: nur nach Zustimmung.

## Startregeln

0. Startkarte enthält den eingebetteten Betriebskern; bei Sitzungsstart/Reset Startkarte + diese AGENTS.md + TASKS.md + Checkpoint lesen.
1. AGENTS.md und TASKS.md lesen.
2. Bei Bedarf ARCHITECTURE.md und DECISIONS.md nachlesen.
3. Quellcode prüfen, Stand rekonstruieren, dann arbeiten.
4. Sitzungsstart-Check: Pfad, `setup_complete`, `last_memory_lint`, `template_version` prüfen; Abweichung in TASKS.md vermerken.

## Mehrere Projekte

- Standard: ein OpenClaw-Agent pro Projekt. Keine Registry; ein Projekt.

## Wartung

- Memory-Lint wöchentlich bzw. wenn `last_memory_lint` älter als 7 Tage ist.
