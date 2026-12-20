# AGENTS.md – Startkarte (Workspace)

> Automatisch geladene Startkarte. Enthält den verbindlichen Betriebskern und die Ladereihenfolge. Ausführliche Projektregeln und Projektgedächtnis liegen ausschließlich im Projektordner (Single Source of Truth) – nicht hier duplizieren.
> Vorlagenversion: {{TEMPLATE_VERSION}}

## Aktives Projekt

- **Name:** {{PROJECT_NAME}}
- **Projektpfad:** {{PROJECT_PATH}}
- **Projektgedächtnis:** {{PROJECT_PATH}}/AGENTS.md und {{PROJECT_PATH}}/TASKS.md
- **Weitere Gedächtnisdateien:** PROJECT.md, ARCHITECTURE.md, INFRASTRUCTURE.md, DECISIONS.md, DEPLOYMENT.md, CHANGE.md, RELEASES.md, TASKS-ARCHIVE.md
- **Betriebsregeln:** project-agent-template/MASTER-PROMPT.md, CORE-RULES.md und references/ (bei Bedarf)
- **Setup-Status:** setup_complete: {{SETUP_COMPLETE}}

## Verbindlicher Betriebskern (generiert – nicht manuell bearbeiten)

<!-- OPENCLAW-START-CARD:START version={{TEMPLATE_VERSION}} core_sha256={{CORE_SHA256}} -->
{{CORE_RULES_BODY}}
<!-- OPENCLAW-START-CARD:END -->

## Ladereihenfolge bei Sitzungsstart

1. Diese Startkarte inkl. eingebettetem Betriebskern lesen.
2. Projekt-`AGENTS.md` (inkl. Frontmatter) lesen.
3. Projekt-`TASKS.md` lesen.
4. Bei Bedarf: `ARCHITECTURE.md`, `DECISIONS.md`, `INFRASTRUCTURE.md`, `DEPLOYMENT.md`, `PROJECT.md`.
5. Bei speziellen Aufgaben: relevante Datei unter `project-agent-template/references/` laden (z. B. `RESEARCH.md`, `SUBAGENTS.md`, `LEARNING.md`).
6. Erst dann gezielt die für den Auftrag relevanten Quellcodedateien.
7. Ist `setup_complete` nicht true: Onboarding über `project-agent-template/SETUP-WIZARD.md` fortsetzen (Standard-`BOOTSTRAP.md` nicht ausführen).

## Nach Kontextkomprimierung oder Session-Reset

1. Diese Startkarte erneut lesen.
2. Projekt-`AGENTS.md` und `TASKS.md` erneut lesen.
3. Letzten Checkpoint in `TASKS.md` prüfen; offene Arbeiten daraus rekonstruieren.
4. Bei Bedarf relevante Referenzdateien und Quellcode lesen.
5. Erst dann weiterarbeiten. Regeln nie aus einer komprimierten Zusammenfassung ableiten.

## Sitzungsstart-Check

- Existiert der Projektpfad?
- Stimmen Projektname und Projektpfad mit dem Frontmatter der Projekt-`AGENTS.md` überein?
- Ist `setup_complete: true`?
- Ist `last_memory_lint` leer oder älter als 7 Tage? Dann Memory-Lint durchführen.
- Ist `template_version` älter als die Vorlagenversion im Paket (falls `project-agent-template/` im Workspace liegt)? Dann Update/Migration gemäß `MIGRATIONS.md` anbieten, nicht automatisch überschreiben.
- Existiert `BOOTSTRAP.md` im Workspace? Nicht dem Standardritual folgen; Onboarding über `SETUP-WIZARD.md` fortsetzen; nach erfolgreichem Abschluss sichern und entfernen.
- Bei Abweichung: Eintrag in Projekt-`TASKS.md` und kurz melden.

## Regeln

- Projektregeln stehen nur in der Projekt-`AGENTS.md`; dieses Dokument nicht mit Projektdokumentation duplizieren.
- Persona (`IDENTITY.md`, `SOUL.md`, `USER.md`) bleibt getrennt vom Projektgedächtnis.
- Der generierte Bereich zwischen den Markern wird bei Updates ersetzt; Inhalte außerhalb bleiben erhalten.
