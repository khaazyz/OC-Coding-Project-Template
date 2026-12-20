---
project: "<Projektname>"
project_path: "<absoluter Pfad>"
template_version: "3.1.1"
setup_complete: false
setup_date: ""
app_version: ""
versioning_scheme: "semver"
last_release: ""
release_channel: "stable"
openclaw_version: ""
compatibility_checked_at: ""
last_learning_review: ""
last_research_watch: ""
version_control: "<git|none|other>"
backup_location: "<Pfad>"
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
build_command: "<Befehl oder n/a>"
test_command: "<Befehl oder n/a>"
lint_command: "<Befehl oder n/a>"
deploy_command: "<Befehl oder n/a>"
approval_required: true
last_memory_lint: ""
---

# AGENTS.md – <Projektname>

## Projekt

- **Name:** <Projektname>
- **Zweck:** <1–3 Sätze>
- **Projektpfad:** <absoluter Pfad>
- **Projektgedächtnis:** AGENTS.md, PROJECT.md, ARCHITECTURE.md, INFRASTRUCTURE.md, TASKS.md, DECISIONS.md, DEPLOYMENT.md, TASKS-ARCHIVE.md, CHANGE.md, RELEASES.md
- **Arbeitsnotizen:** SCRATCH.md (temporär, nicht dauerhaft; nach Aufgaben leeren)
- **Dokumentationssprache:** <Sprachcode, z. B. de/en; siehe docs_language>
- **Versionsverwaltung:** <Git / keine / andere>
- **Sicherungsort:** <Pfad, Aufbewahrungsregel>

## Systeme und Rollen

- **Entwicklungssystem:** <System, OS, Rolle; Quellcode nur hier>
- **Server-/Hosting-Umgebung:** <System oder „nicht vorhanden“; erlaubte Aufgaben>
- **Test-/Ausführungssysteme:** <Systeme oder „nicht vorhanden“; Testaufgaben>
- **Netzwerk/Fernzugang:** <Wege; nur autorisierte Zugänge>

## Build, Test und Prüfung

- **Build:** `<Befehl oder n/a>`
- **Test:** `<Befehl oder n/a>`
- **Lint/Typecheck:** `<Befehl oder n/a>`
- **Deployment/Update:** `<Befehl oder n/a>`

## Bekannte Fallstricke

Wiederkehrende Stolpersteine, Plattform-Eigenheiten, Quoting-Fallen, fehleranfällige Build-Schritte oder bekannte flaky Tests. Bei jedem wiederkehrenden Problem hier ergänzen.

- <Fallstrick> – <Umgang/Vermeidung>

## Skills

In diesem Projekt genutzte oder installierte Skills. Skill-Nutzung im Abschlussbericht nennen; Installationen hier mit Datum, Name, Quelle und Zweck eintragen.

| Skill | Quelle | Installiert am | Zweck |
|---|---|---|---|
| <Name> | <ClawHub/Git/lokal/managed/vorhanden> | <YYYY-MM-DD> | <wofür> |

## Lernschleife

- **Aktiv:** ja
- **Gelernte Skills (OpenClaw Self-Learning):** auto (Nutzung/Änderung immer unter `## Skills` dokumentieren)
- **Projekt-Learning-Review:** propose (Vorschläge in `TASKS.md`; Änderungen an `AGENTS.md`/`DECISIONS.md` erst nach Bestätigung)
- **Intervall:** weekly (zusammen mit dem Memory-Lint)
- **Ablage:** bekannte Fallstricke → `AGENTS.md`; Entscheidungen → `DECISIONS.md`; Aufgaben → `TASKS.md`; kurzlebig → `SCRATCH.md`
- **Regeln:** nur verifizierte, belegbare Lehren; keine Duplikate; Sicherheits-/Freigaberegeln nicht aufweichen
- **Details:** `MASTER-PROMPT.md`, Phase G (Lernschleife)

## Recherche und Marktanalyse

- **Aktiv:** ja
- **Standardtiefe:** brief (quick | brief | deep)
- **Berichtsordner:** research/
- **Berichtssprache:** de
- **Erlaubte Quellen/Domains:** öffentliches Web, eigene Dateien (projektbezogen ergänzen)
- **Standardregeln:** Quellenpflicht (URL + Datum), Fakten/Schätzung/Annahme/Meinung trennen, 2 unabhängige Quellen für Kernaussagen, keine vertraulichen Infos in Suchanfragen, robots.txt/ToS/Urheberrecht beachten, „nicht gefunden“ dokumentieren
- **Berichtsformat:** `templates/RESEARCH-BRIEF.md` → Bericht unter `research/YYYY-MM-DD-<thema>.md`
- **Wiederkehrender Markt-Scan:** off (optional daily/weekly/monthly)
- **Details:** `MASTER-PROMPT.md`, Abschnitt „Recherche und Marktanalyse“

## Subagenten

- **Modus:** <disabled | read-only | full> (Standard: read-only; Write-Worker nur bei full und Freigabe pro Auftrag)
- **Parallelität:** max. <2> Write-Worker (bei `version_control: none` immer max. 1/seriell), max. <2> Read-only, gesamt max. 4; Nesting max. Tiefe 1
- **Timeouts:** Scout <900> s, Reviewer <900> s, Worker <1800> s, Tester <1200> s; Override max. <3600> s
- **Gedächtnis:** Subagenten schreiben nie die Projektgedächtnisdateien; nur Vorschläge mit IDs an den Hauptagenten
- **Kontakt:** Blocker/Approvals über den Hauptagenten; kein direkter Nutzerkontakt
- **Details:** `MASTER-PROMPT.md`, Abschnitt „Subagenten und Delegation“

## Arbeitsregeln

- Quellcodeänderungen ausschließlich auf dem Entwicklungssystem.
- Keine Quellcodeentwicklung auf Test- oder Server-Systemen.
- Keine unautorisierten Deployments, Neustarts produktiver Dienste oder destruktiven Änderungen.
- Vor größeren/risikoreichen Änderungen Sicherung erstellen.
- Keine Geheimnisse in Projektdateien speichern.
- Aufgaben, Bugs und Entscheidungen mit IDs führen (T-, B-, D-) und querverweisen.
- Bei App-Releases `CHANGE.md` (funktional, nutzerorientiert) und `RELEASES.md` (technisch: Build/Test/Deployment/Rollback) aktualisieren.
- <projektspezifische Regeln>

## Freigaben

- Produktive Deployments / Serverneustarts / destruktive Änderungen: nur nach ausdrücklicher Zustimmung (Standard: ja).
- <weitere Freigaberegeln>

## Startregeln (neue Sitzung / nach Kontextverlust)

0. Die automatisch geladene Workspace-Startkarte enthält den eingebetteten Betriebskern (`CORE-RULES.md`); bei Sitzungsstart/Reset zuerst Startkarte + diese `AGENTS.md` + `TASKS.md` + letzten Checkpoint neu lesen.
1. Zuerst diese `AGENTS.md` und `TASKS.md` im Projektordner lesen.
2. Bei Bedarf `ARCHITECTURE.md`, `DECISIONS.md`, `INFRASTRUCTURE.md`, `DEPLOYMENT.md` gezielt nachlesen.
3. Dann den tatsächlichen Quellcode prüfen und den letzten Stand rekonstruieren.
4. Mit der Arbeit erst danach fortfahren.
5. Sitzungsstart-Check: Pfad existiert, `setup_complete: true`, `last_memory_lint` nicht älter als 7 Tage, `template_version` aktuell (Update/Migration gemäß `MIGRATIONS.md` anbieten). Abweichung in `TASKS.md` vermerken und melden.

## Mehrere Projekte

- Standard: ein OpenClaw-Agent pro Projekt (eigener Workspace, eigenes Projektgedächtnis). Mehrere Projekte im selben Agenten nur als bewusste Ausnahme.
- Registry: `PROJECTS.md` (falls vorhanden). Bei unklarer Zuordnung fragen.

## Wartung

- Memory-Lint wöchentlich bzw. wenn `last_memory_lint` älter als 7 Tage ist.
