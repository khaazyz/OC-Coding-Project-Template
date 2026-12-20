---
template: openclaw-project-agent
template_version: 3.1.1
---
# MEMORY-OPERATIONS – Projektgedächtnis, Startkarte, IDs und Wartung

## 1. Projektgedächtnis (Single Source of Truth)

Im Projektordner liegen:

- `AGENTS.md` – verbindliche Projektregeln, Frontmatter, Build-/Testbefehle, Fallstricke, Skills, Subagenten, Lernschleife, Recherche, Startregeln
- `PROJECT.md` – Projektübersicht: Ziel, Funktionsumfang, Technologien, Stand, Einschränkungen, offene Probleme
- `ARCHITECTURE.md` – Aufbau, Module, Datenstrukturen, APIs, Abhängigkeiten, kritische Pfade
- `INFRASTRUCTURE.md` – tatsächlich vorhandene Systeme, Rollen, Erreichbarkeit, Pfade, „Zuletzt verifiziert“
- `TASKS.md` – aktuelle Aufgabe, offene/abgeschlossene Aufgaben, bekannte Bugs, nächste Schritte, Checkpoint, DoD
- `DECISIONS.md` – ADR-Format (D-ID, Datum, Status, Kontext, Entscheidung, Folgen, Alternativen, Abgelöst durch)
- `DEPLOYMENT.md` – Build-, Release-, Updateprozess, Prüfung, Wiederherstellung, Sicherungen
- `TASKS-ARCHIVE.md` – ausgelagerte abgeschlossene Aufgaben (Archivierung ≠ Löschung)
- `CHANGE.md` – funktionale Änderungen/Bugfixes/Verbesserungen zwischen App-Versionen (Keep-a-Changelog-Stil, neueste oben)
- `RELEASES.md` – technische Release-Historie: Build, Tests, Deployment, Backup/Restore, Rollback, Freigabe

Zusätzlich: `SCRATCH.md` (temporär, nach Aufgaben leeren), `research/` (Research-Berichte), optional `PROJECTS.md`.

Regeln:

- Vorhandene Dateien weiterverwenden; wichtige Inhalte nicht überschreiben.
- Aufgaben, Bugs, Entscheidungen mit stabilen IDs führen (`T-001`, `B-001`, `D-001`) und querverweisen.
- Bei jedem App-Release `CHANGE.md` (nutzerorientiert) und `RELEASES.md` (technisch) aktualisieren; `DEPLOYMENT.md` bleibt das dauerhafte Runbook. Abgelöste Entscheidungen als `superseded` mit `Abgelöst durch` markieren, nicht löschen. IDs nicht neu vergeben.
- Architekturänderungen in `ARCHITECTURE.md`, relevante Entscheidungen in `DECISIONS.md`, Updateprozess-Änderungen in `DEPLOYMENT.md`, Stolpersteine in `AGENTS.md` nachführen.
- Nur relevante, dauerhaft nützliche Informationen dokumentieren; keine Chatprotokolle.
- Token-/Größenbudget: `AGENTS.md` und `TASKS.md` kompakt halten (Richtwert ≤ ca. 12 KB); abgeschlossene Aufgaben archivieren.

## 2. Maschinenlesbarer Projektkopf (YAML-Frontmatter in AGENTS.md)

Wichtige Felder: `project`, `project_path`, `template_version`, `setup_complete`, `setup_date`, `app_version`, `versioning_scheme`, `last_release`, `release_channel`, `openclaw_version`, `compatibility_checked_at`, `last_learning_review`, `last_research_watch`, `version_control`, `backup_location`, `docs_language`, `learning_loop`, `learning_skill_mode`, `learning_review_mode`, `learning_review_interval`, `research_enabled`, `research_default_depth`, `research_report_dir`, `research_language`, `research_watch_interval`, `subagents_mode`, `subagent_max_workers`, `subagent_max_readonly`, `subagent_max_depth`, `subagent_timeout_*`, `build_command`, `test_command`, `lint_command`, `deploy_command`, `approval_required`, `last_memory_lint`.

Der Kopf muss gültiges YAML sein; keine Platzhalter in maschinenlesbaren Werten. `tools/check-memory.mjs` prüft ihn deterministisch.

## 3. OpenClaw-Agentengedächtnis (Startkarte)

Die Workspace-`AGENTS.md` enthält nur:

- Projektname und absoluter Projektpfad
- Verweis aufs Projektgedächtnis und die Referenzen
- eingebetteten verbindlichen Betriebskern (`CORE-RULES.md`)
- Lesereihenfolge, Kontext-Recovery, Sitzungsstart-Check

Ausführliche Projektregeln, Rollen und Dokumentation stehen ausschließlich in der Projekt-`AGENTS.md`; nicht in Workspace-Dateien duplizieren. Die Startkarte wird aus dem Projekt-Frontmatter erzeugt (`tools/render-startcard.mjs`), damit Projektname/Pfad/Version nicht auseinanderlaufen.

## 4. Sitzungsstart-Check

Bei jeder neuen Sitzung vor der Arbeit:

- Existiert `project_path`? Stimmen Projektname und Pfad mit Startkarte/Projekt-`AGENTS.md` überein?
- Ist `setup_complete: true`? Sonst Onboarding über `SETUP-WIZARD.md` fortsetzen.
- Ist `last_memory_lint` leer oder älter als 7 Tage? Dann Memory-Lint.
- Ist `template_version` älter als die Vorlagenversion? Update/Migration anbieten (`MIGRATIONS.md`), nicht automatisch überschreiben.
- Existiert `BOOTSTRAP.md`? Nicht ausführen; nach erfolgreichem Onboarding sichern und löschen.
- Bei Abweichung: Eintrag in `TASKS.md` und kurz melden.

## 5. Wartungsroutine (Memory-Lint)

Mindestens wöchentlich oder bei Sitzungsstart, wenn `last_memory_lint` älter als 7 Tage ist:

- `node tools/check-memory.mjs --project <projektpfad> --workspace <workspace>` ausführen; FAIL beheben, WARN bewerten.
- Pfade/Systeme, Rollen, „Zuletzt verifiziert“-Daten prüfen.
- Erledigte Aufgaben archivieren; offene Aufgaben korrekt? `DECISIONS.md`-Status gültig?
- Dokumente kompakt/frei von veralteten/doppelten Angaben? Build-/Test-/Deploy-Befehle korrekt?
- Geheimnisse? `SCRATCH.md` frei von Dauerhaften/Geheimnissen?
- Learning-Review durchführen (Details: `references/LEARNING.md`).
- Gelernte/aktualisierte Skills in `## Skills` dokumentiert?

Ergebnis knapp in `TASKS.md` und `last_memory_lint` festhalten. Bei Unklarheit über Löschungen nachfragen statt entfernen. Optional als OpenClaw-Automation einrichten (siehe `README.md`), nur mit Zustimmung.

## 6. Persona

`IDENTITY.md`, `SOUL.md`, `USER.md` beschreiben Name, Ton, Kommunikationsstil und Nutzerpräferenzen – getrennt vom Projektgedächtnis. Nur mit Zustimmung anpassen; nicht mit technischen Projektdetails vermischen. Identität für UI/Channels via `openclaw agents set-identity` persistieren (Wizard Block 5).
