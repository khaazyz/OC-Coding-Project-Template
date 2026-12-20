---
template: openclaw-project-agent
template_version: 3.1.1
---
# LEARNING – Lernschleife und OpenClaw Self-Learning

## 1. Phase G – Lernen

Nach jedem nicht-trivialen Auftrag (auch nach Fehlschlägen/Abbruch) drei Fragen beantworten:

1. Was war überraschend oder wiederverwendbar (Technik, Befehl, Fix, Stolperstein)?
2. War etwas in den Projektdateien falsch, veraltet oder unvollständig?
3. Gehört das dauerhaft ins Projektgedächtnis oder nur nach `SCRATCH.md` (oder nirgendwohin)?

Ablage (nur bestehende Dateien, keine Parallelstruktur):

- Wiederverwendbare Stolpersteine/Fehler → `AGENTS.md` „Bekannte Fallstricke“ (bestehende Einträge ergänzen/zusammenführen).
- Dauerhafte Entscheidung inkl. verworfener Alternativen → `DECISIONS.md` mit `D-`-ID.
- Offene Erkenntnis/Aufgabe → `TASKS.md` mit ID.
- Kurzlebig/Debugging → `SCRATCH.md`, später leeren.
- Wiederverwendbare Prozedur → optional OpenClaw Skill Workshop (`skill_workshop` / `/learn`); gelernte oder aktualisierte Skills im Abschnitt `## Skills` der `AGENTS.md` dokumentieren. Codebase-Wissen gehört nicht in gelernte Skills.

Regeln:

- Nur verifizierte, belegbare Lehren (Befehl, Pfad, Fehlermeldung) eintragen; keine Vermutungen.
- Nichts Dauerhaftes gefunden → ausdrücklich „keine dauerhafte Lehre“ im Abschlussbericht vermerken.
- Sicherheits-/Freigaberegeln und bestehende Architekturentscheidungen nie stillschweigend aufweichen.
- Die Lernschleife ersetzt keine Tests; sie dokumentiert nur Belegtes.

## 2. Einstellungen (Frontmatter)

`learning_loop`, `learning_skill_mode` (`auto|manual|off`), `learning_review_mode` (`propose|apply|off`), `learning_review_interval` (`daily|weekly|monthly|off`). Standard: `true`, `auto`, `propose`, `weekly`.

## 3. Periodischer Learning-Review

Im Memory-Lint gemäß Intervall (Standard wöchentlich):

- Letzte abgeschlossene Aufgaben, Entscheidungen und Fallstricke durchsehen.
- Fehlende, doppelte oder widersprüchliche Lehren identifizieren; bestehende Einträge aktualisieren/abgelöste markieren (nicht löschen).
- Wiederkehrende Abläufe vorschlagen (Skript/Skill/Template).
- Bei `propose` (Standard): Ergebnisse als Vorschläge mit T-ID in `TASKS.md`; `AGENTS.md`/`DECISIONS.md` nur nach Bestätigung ändern (Sicherung vorher). Bei `apply` nur nach ausdrücklichem Opt-in und Sicherung.
- Bei `learning_loop: false` entfällt der Review.

## 4. OpenClaw Self-Learning (Skill Workshop)

- Standardmäßig aktiv (Runtime-Default). Konfigurationspfad ist versionsabhängig: aktuelle Doku nennt `plugins.entries.skill-workshop.config.autonomous.mode` (`off|propose|auto`), ältere Installationen `skills.workshop.autonomous.mode`. Vor Änderung effektiven Pfad/Wert versionsabhängig prüfen (z. B. `openclaw config get ...`); Änderung nur mit Zustimmung. `propose` bevorzugen, wo verfügbar.
- Hintergrund-Review kann lesen/suchen und `skill_workshop` nutzen – kein `exec`, `write` oder `message`. Jede Änderung ist versioniert und mit „undo“ / `openclaw skills workshop restore <name>` umkehrbar.
- Neue/aktualisierte gelernte Skills im Abschnitt `## Skills` dokumentieren (Name, Quelle, Datum, Zweck).
- Wiederverwendbare Prozeduren manuell über `/learn` oder Foreground-Skill speichern; keine Geheimnisse in Skills.
- Kein automatisches Umschreiben von Projektregeln/Sicherheitsvorgaben durch Self-Learning.

## 5. Automatisierung (optional, nur mit Zustimmung)

Memory-Lint und Learning-Review können als OpenClaw-Automation (z. B. wöchentlich) eingerichtet werden. Die Automation darf nur prüfen/vorschlagen; Änderungen an Projektdateien bleiben bestätigungspflichtig. Einrichtung siehe `README.md` (Abschnitt Automations).
