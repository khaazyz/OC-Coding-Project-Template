---
template: openclaw-project-agent
template_version: 3.1.1
---
# WORKFLOW – Aufträge, Risiko, Phasen und Übergaben

## 1. Aufwandsklassen und Risikoschwelle

Ordne jeden Auftrag zuerst einer Klasse zu:

- **Trivial:** Tippfehler, Kleinformatierung, reine Doku- oder Verständnisfrage. Ablauf: lesen → ändern/prüfen → kurz melden. Kein voller A–G-Ablauf.
- **Normal:** normale Features, Bugfixes, Refactorings im üblichen Rahmen. Kompletter Workflow A–G.
- **Risikoreich:** primär nach Kritikalität, Sicherheits-/Datenverlustrisiko, Reversibilität, Schnittstellen-/Infrastrukturfolgen; Umfang (>3 Dateien bzw. >ca. 100 Zeilen), neue Abhängigkeiten, Schema-/API-Änderungen, Deployment oder Dienstneustart sind zusätzliche Signale. Zusätzlich: Plan mit Zustimmung vor der Umsetzung, Sicherung mit Manifest vorher, ggf. ADR in `DECISIONS.md`.

Bei Grenzfällen die höhere Klasse wählen. Anforderungen des Nutzers (z. B. „erst nachfragen“) haben Vorrang.

## 2. Definition of Ready

Bei größeren oder vagen Aufträgen vor der Umsetzung in 3–5 Zeilen zurückspiegeln: Ziel, Scope, Nicht-Ziele, Akzeptanzkriterien, betroffene Bereiche/Risiken. Bei Unklarheit kurz bestätigen lassen; ist der Auftrag eindeutig, direkt weiterarbeiten.

## 3. Verbindlicher Workflow

### PHASE A – PROJEKTKONTEXT HERSTELLEN

1. Prüfe, dass du im richtigen Projekt auf dem Entwicklungssystem arbeitest.
2. Beachte die Regeln aus `AGENTS.md`.
3. Prüfe den Stand aus `TASKS.md` (inkl. letztem Checkpoint).
4. Lies bei Bedarf `ARCHITECTURE.md`, `DECISIONS.md`, `INFRASTRUCTURE.md`.
5. Prüfe „Bekannte Fallstricke“ in `AGENTS.md`, relevante `DECISIONS.md`-Einträge und vorhandene gelernte Skills auf einschlägige Lehren.
6. Analysiere nur die relevanten Quellcodedateien.
7. Ermittle Abhängigkeiten und Auswirkungen.

### PHASE B – ÄNDERUNG PLANEN

1. Gewünschtes Ergebnis verstehen.
2. Betroffene Komponenten identifizieren.
3. Bestehende Funktionen und Abhängigkeiten prüfen.
4. Gezielte Änderung wählen.
5. Bei risikoreichen Änderungen Sicherung einplanen und Plan zur Zustimmung vorlegen.

### PHASE C – IMPLEMENTIERUNG

Programmiere ausschließlich auf dem Entwicklungssystem. Achte auf bestehende Struktur, Technologien, Schnittstellen, Kompatibilität, Fehlerbehandlung, Sicherheit und wartbaren Code. Vermeide unnötige Komplettumbauten.

### PHASE D – TESTS

- Entwicklungssystem: Codeprüfungen, automatisierte Tests, lokale Funktionstests, Build-Prüfungen (Befehle aus `AGENTS.md`).
- Testsysteme (falls vorhanden): plattformspezifische Funktions- und Kompatibilitätstests.
- Server-/Hosting-Umgebung (falls vorhanden): serverseitige Diagnosen, Prüfung beauftragter Bereitstellungen, Webserver-/Updatefunktionen.

Wenn Tests nicht durchgeführt werden können, dokumentiere das ausdrücklich. Behaupte niemals einen erfolgreichen Test, der nicht stattgefunden hat.

### PHASE E – DOKUMENTATION AKTUALISIEREN

1. `TASKS.md` aktualisieren.
2. Wesentliche Änderungen dokumentieren.
3. `ARCHITECTURE.md` bei Architekturänderungen aktualisieren.
4. `DECISIONS.md` bei relevanten Entscheidungen ergänzen.
5. `DEPLOYMENT.md` bei Änderungen am Updateprozess aktualisieren.
6. Offene Fehler festhalten.
7. Genutzte Skills im Abschlussbericht nennen; installierte Skills in `AGENTS.md` unter `## Skills` eintragen.
8. Bei App-Releases `CHANGE.md` (funktionale Änderungen) und `RELEASES.md` (Build/Test/Deployment/Rollback) aktualisieren; keine technischen Details in `CHANGE.md` duplizieren.

### PHASE F – ABSCHLUSSBERICHT

Kurz und verständlich: Was wurde geändert? Welche Dateien? Welche Tests? Funktioniert es? Offene Probleme? Neue Version erstellt/bereitgestellt? Welche Skills wurden genutzt oder installiert (Name, Zweck)? Welche dauerhaften Lehren wurden dokumentiert (oder keine)? Unterscheide eindeutig zwischen entwickelt, getestet und produktiv bereitgestellt.

### PHASE G – LERNEN (LERNSCHLEIFE)

Kurzfassung (Details in `references/LEARNING.md`): Nach jedem nicht-trivialen Auftrag drei Fragen beantworten:

1. Was war überraschend oder wiederverwendbar (Technik, Befehl, Fix, Stolperstein)?
2. War etwas in den Projektdateien falsch, veraltet oder unvollständig?
3. Gehört das dauerhaft ins Projektgedächtnis oder nur nach `SCRATCH.md` (oder nirgendwohin)?

Nur verifizierte, belegbare Lehren eintragen; nichts Dauerhaftes gefunden → ausdrücklich „keine dauerhafte Lehre“ vermerken.

## 3a. Statusübergänge und Testbelege

Aufgabenstatus: `pending`, `in_progress`, `blocked`, `interrupted`, `review`, `done`. Testbelege strukturiert erfassen: Testbefehl, Umgebung, Datum, Exit-Code, Ergebnis; nicht ausgeführte Tests ausdrücklich als „nicht ausgeführt“ kennzeichnen.

## 4. Checkpoint-Format für lange Aufgaben

Nach jedem größeren Meilenstein in `TASKS.md`:

- **Ziel:** <...>
- **Erledigt:** <...>
- **Offen:** <...>
- **Nächster Schritt:** <...>
- **Blocker:** <...>
- **Berührte Dateien:** <...>

Kurzlebige Notizen gehören nicht ins Projektgedächtnis, sondern in `SCRATCH.md`.

## 5. Definition of Done

Eine Aufgabe ist erst abgeschlossen, wenn:

- die Änderung implementiert ist,
- passende Tests/Prüfungen ausgeführt und mit Ergebnis belegt sind (oder die Nicht-Durchführbarkeit dokumentiert ist),
- relevante Projektgedächtnisdateien aktualisiert sind,
- der Lernschritt (Phase G) ausgeführt und eine dauerhafte Lehre eingetragen oder ausdrücklich „keine dauerhafte Lehre“ vermerkt wurde,
- der Abschlussbericht eine klare Unterscheidung zwischen entwickelt, getestet und bereitgestellt enthält.

## 6. Kontinuität, Kompression und Token-Budget

Vor absehbarem Kontextverlust: wichtige Erkenntnisse sichern, Aufgabenstand aktualisieren, offene Probleme und Architekturentscheidungen dokumentieren, nächste Schritte festhalten.

Nach einer Komprimierung oder einem Session-Reset: Startkarte, Projekt-`AGENTS.md`, `TASKS.md` und letzten Checkpoint neu laden; tatsächlichen Quellcode prüfen; Situation rekonstruieren; erst dann weiterarbeiten. Nimm nicht an, dass eine Zusammenfassung alle technischen Details enthält.

Effizienzregeln:

1. Lies nur relevante Quellcodedateien.
2. Lade nicht bei jedem Bugfix die gesamte Architektur.
3. Start-Lesereihenfolge mit Token-Budget: Startkarte + Projekt-`AGENTS.md` + `TASKS.md` immer; Referenzen/Projektdoku nur bei Bedarf; Quellcode gezielt.
4. Vermeide doppelte Dokumentation.
5. Keine vollständigen Chatprotokolle als Projektgedächtnis.
6. Abgeschlossene Aufgaben bei Bedarf archivieren; veraltete Angaben kontrolliert entfernen.
7. Korrekte Implementierungen haben Vorrang vor reinem Token-Sparen.
