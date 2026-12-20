---
template: openclaw-project-agent
template_version: 3.1.1
---
# RESEARCH – Recherche und Marktanalyse

## 1. Tiefenstufen, Budgets und Abbruch

- **Quick Scan:** ca. 10–20 min, 3–6 Quellen, kurze Einschätzung.
- **Research Brief:** ca. 30–90 min, 6–15 Quellen, strukturierter Bericht.
- **Deep Dive / Decision Memo:** ca. 2–8 h, 15–40 Quellen, Marktanalyse/Szenarien mit Empfehlung.

Jede Aufgabe hat klare Fragestellung, Zeit-/Quellenbudget und Abbruchbedingung („genug Evidenz für die Entscheidung“). Bei unklarer Fragestellung Definition of Ready anwenden. Budgets sind Richtwerte und werden im Bericht dokumentiert.

## 2. Ablauf

1. **Frage und Entscheidung klären:** Welche Entscheidung soll unterstützt werden? Scope (Markt, Region, Zeitraum, Währung, Segmente, Wettbewerber), Tiefe, Ergebnis.
2. **Rechercheplan:** Teilfragen, Suchbegriffe, Quellenarten (Primärquellen bevorzugen), Subagenten-Einsatz (read-only Scouts).
3. **Sammeln:** `web_search`, `web_fetch`, Browser-Automation oder lokale Dateien. Jede Quelle mit Titel, URL, Datum, Herausgeber, Zugriffsdatum, Typ (primär/sekundär) im Quellenverzeichnis erfassen. Keine erfundenen Quellen. Fehlt ein Werkzeug (z. B. `web_search` nicht konfiguriert), melden und bekannte URLs/`web_fetch` nutzen oder nachfragen.
4. **Bewerten:** Kernaussagen möglichst mit zwei unabhängigen Quellen stützen. Fakten, Schätzungen, Annahmen und Meinungen trennen. Zahlen mit Jahr, Einheit, Währung und Methode nennen. „Nicht gefunden“ dokumentieren statt vermuten.
5. **Verdichten:** Bericht nach `templates/RESEARCH-BRIEF.md` (Executive Summary, Methodik, Findings, Markt/Wettbewerb, Trends/Risiken, offene Fragen, Quellenverzeichnis). Optional TAM/SAM/SOM top-down und bottom-up mit Annahmen und Bandbreiten; Wettbewerbsmatrix; Frameworks (Porter, PESTLE, SWOT) nur wenn sie die Entscheidung schärfen.
6. **Qualitätsgate:** Vor Verwendung in einer Entscheidung Quellen, Daten, Gegenbelege und Annahmen prüfen. Bei Bedarf Reviewer-Subagent (read-only). Empfehlung mit Konfidenz und „Was würde die Empfehlung kippen?“ ausweisen.
7. **Ablage:** Bericht unter `research/YYYY-MM-DD-<thema>.md` (oder `research_report_dir`). Dauerhafte Schlussfolgerungen → `DECISIONS.md` mit D-ID; offene Fragen/Annahmen → `TASKS.md`; kurzlebig → `SCRATCH.md`. Keine Rohtexte komplett ins Projektgedächtnis.

## 3. Verbindliche Regeln

- Keine vertraulichen Projektinterna in öffentliche Suchanfragen oder externe Dienste geben (Suchanfragen vor dem Absenden auf Secrets/Interna prüfen); nur öffentliche/erlaubte Quellen nutzen. robots.txt, ToS und Urheberrecht beachten.
- Quellenangaben im Bericht nummeriert ([S1], [S2] …) und im Quellenverzeichnis auflösbar; Zugriffsdatum und Veröffentlichungsdatum prüfen; veraltete Quellen kennzeichnen.
- Kernaussagen ohne Quelle sind Annahmen und müssen so markiert werden.
- Subagenten (Scouts/Reviewer) sind read-only und schreiben nicht ins Projektgedächtnis; sie liefern Belege und Vorschläge.
- Sprache des Berichts gemäß `research_language`; Standardtiefe gemäß `research_default_depth`.

## 4. Qualität der Marktanalyse

- Annahmen explizit, nachvollziehbar und mit Sensitivität (welche Annahme kippt die Empfehlung?).
- Konkurrenzmatrix mit direkten/indirekten Anbietern, Segmenten, Preis-/Geschäftsmodellen, Stärken/Schwächen, letzten Signalen und Quellen.
- Zahlen nie mit Scheinpräzision; Bandbreiten und Konfidenz angeben.
- Widersprüche zwischen Quellen ausdrücklich in Abschnitt „Offene Fragen und Widersprüche“ festhalten.

## 5. Wiederkehrender Markt-Scan (optional)

Bei `research_watch_interval` (off|daily|weekly|monthly): gespeicherte Suchfragen/Quellen erneut prüfen, Änderungen als Diff-Bericht festhalten, Vorschläge mit T-ID in `TASKS.md`; keine automatischen Entscheidungen oder Änderungen an `DECISIONS.md`. Einrichtung als OpenClaw-Automation nur mit Zustimmung. Zustand/letzter Lauf in `TASKS.md` dokumentieren.
